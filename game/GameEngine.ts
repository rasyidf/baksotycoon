import type { GameState, MenuCategory, Equipment, IngredientUpgrade, UpgradeCategory, Location } from "./types"
import { 
  CUSTOMER_GENERATION_RATE, 
  BASE_CUSTOMERS_PER_DAY, 
  DAY_LENGTH, 
  QUEUE_PATIENCE_UPDATE_INTERVAL,
  WEATHER_MESSAGES,
  INSUFFICIENT_INGREDIENTS_MESSAGE,
  REPUTATION_ADJUSTMENT_FACTOR,
  SALES_TARGET_RATIO
} from "./constants"
import { ITimer } from "./ITimer"
import { IGameRenderer } from "./renderers/IGameRenderer"
import { CustomerVisual } from "./renderers/IGameRenderer"
import { EventEmitter } from "./events/EventEmitter"
import type { GameEvents } from "./events/GameEvents"
import { GameContainer } from "./di/GameContainer"
import { FranchiseData } from "./managers/FranchiseManager"

export default class GameEngine {
  private container: GameContainer
  private customerGenerationInterval: string | number | null = null
  private dayProgressInterval: string | number | null = null
  private patienceUpdateInterval: string | number | null = null
  private dayTimeRemaining = 0
  private isPaused = false

  // Expose event emitter for components to subscribe to
  public events: EventEmitter<GameEvents>

  constructor(initialState: GameState, timer?: ITimer, renderer?: IGameRenderer) {
    try {
      console.log("Creating GameEngine with initial state...")
      
      // Create and initialize container with dependencies
      this.container = new GameContainer(initialState)
      console.log("GameContainer created, initializing...")
      
      this.container.initialize({ 
        timer,
        renderer,
        initialState
      })
      console.log("GameContainer initialized")
      
      // Store reference to events for convenience
      this.events = this.container.events
      
      // Connect renderer to event system for customer updates
      this.container.renderer.onCustomersChange(customers => {
        this.events.emit("customers:update", customers)
      })
      
      console.log("GameEngine constructor completed successfully")
    } catch (err) {
      console.error("Error in GameEngine constructor:", err)
      throw new Error(`Failed to create game engine: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  public getState(): GameState {
    return this.container.stateManager.getState()
  }

  public start(): void {
    try {
      console.log("Starting GameEngine...")
      
      // Initial setup when the game first loads
      this.events.emit("state:update", this.getState())
      console.log("GameEngine started successfully")
    } catch (err) {
      console.error("Error starting GameEngine:", err)
      throw new Error(`Failed to start game engine: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  public startDay(): void {
    try {
      if (!this.container.stateManager.startDay()) return

      // Check if we have enough ingredients to start the day
      const canStart = this.container.stateManager.hasEnoughIngredients()

      if (!canStart) {
        this.container.stateManager.addCustomerFeedback(INSUFFICIENT_INGREDIENTS_MESSAGE)
        this.container.stateManager.endDay()
        this.events.emit("error", { message: INSUFFICIENT_INGREDIENTS_MESSAGE })
        return
      }

      // Check if player can afford daily expenses
      if (!this.container.storeManager.canCoverDailyExpenses(this.getState())) {
        this.container.stateManager.addCustomerFeedback("You don't have enough money to cover today's rent and maintenance costs!")
        this.container.stateManager.endDay()
        this.events.emit("error", { message: "Not enough money for daily expenses" })
        return
      }

      // Apply daily expenses at the start of the day
      const stateWithExpenses = this.container.storeManager.applyDailyExpenses(this.getState())
      this.container.stateManager.updateState(stateWithExpenses)

      // Generate weather for the day
      const todayWeather = this.container.weatherManager.generateDailyWeather()
      
      // Add weather info to feedback
      const weatherMessage = WEATHER_MESSAGES[todayWeather.type]
      this.container.stateManager.addCustomerFeedback(weatherMessage)

      // Clear existing customers through the renderer
      this.container.renderer.startDay()
      
      // Clear customer queue
      this.container.customerManager.clearQueue()

      // Set up the day timer
      this.dayTimeRemaining = DAY_LENGTH
      this.dayProgressInterval = this.container.timer.setInterval(() => {
        if (this.isPaused) return

        this.dayTimeRemaining -= 1000
        const progress = 1 - this.dayTimeRemaining / DAY_LENGTH

        // Emit day progress event
        this.events.emit("state:day:progress", progress)
        
        // Update the renderer
        this.container.renderer.updateDayProgress(progress)

        if (this.dayTimeRemaining <= 0) {
          this.endDay()
        }
      }, 1000)

      // Start generating customers
      this.startGeneratingCustomers()
      
      // Start patience update interval
      this.startPatienceUpdateInterval()
    } catch (err) {
      console.error("Error in startDay:", err)
      // Don't rethrow - we want the game to continue even if day start fails
      this.events.emit("error", { message: `Failed to start day: ${err instanceof Error ? err.message : String(err)}` })
    }
  }

  private startGeneratingCustomers(): void {
    // Get current state
    const state = this.getState()
    
    // Calculate total customers using GameManager
    const totalCustomers = this.container.gameManager.calculateDailyCustomers(
      state, 
      BASE_CUSTOMERS_PER_DAY
    )

    // Generate customers over time
    let customersGenerated = 0
    this.customerGenerationInterval = this.container.timer.setInterval(() => {
      if (this.isPaused) return

      if (customersGenerated < totalCustomers) {
        this.container.gameManager.generateCustomer(this.getState())
        customersGenerated++
      } else {
        // Stop generating customers when we've reached the limit
        if (this.customerGenerationInterval) {
          this.container.timer.clearInterval(this.customerGenerationInterval)
          this.customerGenerationInterval = null
        }
      }
    }, CUSTOMER_GENERATION_RATE)
  }

  public endDay(): void {
    // Use state manager to end the day
    if (!this.container.stateManager.endDay()) return

    // Clean up intervals
    if (this.customerGenerationInterval) {
      this.container.timer.clearInterval(this.customerGenerationInterval)
      this.customerGenerationInterval = null
    }

    if (this.dayProgressInterval) {
      this.container.timer.clearInterval(this.dayProgressInterval)
      this.dayProgressInterval = null
    }
    
    if (this.patienceUpdateInterval) {
      this.container.timer.clearInterval(this.patienceUpdateInterval)
      this.patienceUpdateInterval = null
    }
    
    // Clear customer queue
    this.container.customerManager.clearQueue()

    // Update reputation based on sales and quality
    this.updateReputation()

    // Clear customers in renderer
    this.container.renderer.endDay()

    // Process daily random events (e.g., supply shortages, food festival)
    this.container.eventManager.processDailyEvents(this.getState())
  }

  private updateReputation(): void {
    const state = this.getState()
    
    // Calculate reputation change based on sales and customer satisfaction
    const salesRatio = Math.min(1, state.dailyStats.sales / BASE_CUSTOMERS_PER_DAY)

    // If we sold to most potential customers, reputation goes up
    // If we sold to few, reputation goes down
    const reputationChange = (salesRatio - SALES_TARGET_RATIO) * REPUTATION_ADJUSTMENT_FACTOR

    // Update reputation through state manager
    this.container.stateManager.updateReputation(reputationChange, 'daily sales')
  }

  // Add event subscription methods for components
  public onStateUpdate(callback: (state: GameState) => void): () => void {
    return this.events.on("state:update", callback)
  }

  public onDayProgressUpdate(callback: (progress: number) => void): () => void {
    return this.events.on("state:day:progress", callback)
  }

  public onCustomersUpdate(callback: (customers: CustomerVisual[]) => void): () => void {
    return this.events.on("customers:update", callback)
  }

  public destroy(): void {
    // Clean up intervals
    if (this.customerGenerationInterval) {
      this.container.timer.clearInterval(this.customerGenerationInterval)
    }

    if (this.dayProgressInterval) {
      this.container.timer.clearInterval(this.dayProgressInterval)
    }
    
    if (this.patienceUpdateInterval) {
      this.container.timer.clearInterval(this.patienceUpdateInterval)
    }
    
    // Clean up container resources
    this.container.dispose()
  }
  
  /**
   * Start interval to update customer patience in the queue
   */
  private startPatienceUpdateInterval(): void {
    // Update customer patience regularly
    this.patienceUpdateInterval = this.container.timer.setInterval(() => {
      if (this.isPaused) return
      const state = this.getState()
      
      // Get the current queue length to factor into patience decay
      const queueLength = this.container.customerManager.getQueueLength()
      
      // Update patience for all customers in queue
      this.container.customerManager.updateQueuePatience(
        this.container.timer.now(), 
        state.reputation,
        queueLength
      )
    }, QUEUE_PATIENCE_UPDATE_INTERVAL)
  }

  /**
   * Pause the game
   */
  public pause(): void {
    this.isPaused = true
    this.events.emit("state:pause", true)
  }

  /**
   * Resume the game
   */
  public resume(): void {
    this.isPaused = false
    this.events.emit("state:pause", false)
  }

  /**
   * Buy an ingredient
   * @param ingredientId ID of the ingredient to buy
   * @param amount Amount to buy
   */
  public buyIngredient(ingredientId: string, amount: number): void {
    const state = this.getState()
    const ingredient = state.ingredients[ingredientId]
    if (!ingredient) return
    
    const totalCost = ingredient.price * amount
    
    // Check if player has enough money
    if (state.money < totalCost) {
      this.events.emit("error", { message: "Not enough money to buy ingredients" })
      return
    }
    
    // Update money (negative amount for spending)
    this.container.stateManager.updateMoney(-totalCost, 'purchase ingredient')
    
    // Update ingredient quantity
    this.container.stateManager.updateIngredientQuantity(ingredientId, amount, 'purchase')
  }

  /**
   * Set the price of the bakso
   * @param price New price
   */
  public setPrice(price: number): void {
    this.container.stateManager.setPrice(price)
  }

  /**
   * Set the price for a specific menu item
   * @param recipeId ID of the recipe
   * @param price New price
   */
  public setMenuItemPrice(recipeId: string, price: number): void {
    this.container.gameManager.setMenuItemPrice(recipeId, price)
  }

  /**
   * Get menu items by category
   * @param category Optional category to filter by
   * @returns Array of recipe IDs for the menu items
   */
  public getMenuItems(category?: MenuCategory): string[] {
    return this.container.gameManager.getMenuItems(this.getState(), category)
  }

  /**
   * Add a menu item to make it available to customers
   * @param recipeId ID of the recipe to add as a menu item
   * @returns True if successfully added, false otherwise
   */
  public addMenuItem(recipeId: string): boolean {
    return this.container.gameManager.addMenuItem(recipeId)
  }

  /**
   * Remove a menu item to make it unavailable to customers
   * @param recipeId ID of the recipe to remove
   * @returns True if successfully removed, false otherwise
   */
  public removeMenuItem(recipeId: string): boolean {
    return this.container.gameManager.removeMenuItem(recipeId)
  }

  /**
   * Calculate the profit margin for a recipe
   * @param recipeId ID of the recipe to calculate profit for
   * @returns Profit margin as a percentage
   */
  public calculateProfitMargin(recipeId: string): number {
    return this.container.resourceManager.calculateProfitMargin(this.getState(), recipeId)
  }

  /**
   * Check if there are enough ingredients to make a recipe
   * @param recipeId ID of the recipe to check
   * @returns True if has enough ingredients, false otherwise
   */
  public hasEnoughIngredientsForRecipe(recipeId: string): boolean {
    return this.container.resourceManager.hasEnoughIngredientsForRecipe(this.getState(), recipeId)
  }

  /**
   * Get list of missing ingredients for a recipe
   * @param recipeId ID of the recipe to check
   * @returns Array of ingredient IDs that are missing or insufficient
   */
  public getMissingIngredients(recipeId: string): string[] {
    return this.container.resourceManager.getMissingIngredients(this.getState(), recipeId)
  }

  /**
   * Set the recipe to use
   * @param recipeId ID of the recipe
   * @param ingredientAmounts Ingredient amounts for the recipe
   */
  public setRecipe(recipeId: string, ingredientAmounts: Record<string, number>): void {
    this.container.stateManager.updateRecipe(recipeId, ingredientAmounts)
    
    // Recalculate recipe quality
    const quality = this.container.gameManager.calculateRecipeQuality(this.getState())
    
    // Emit recipe quality calculated event
    this.events.emit("recipe:quality:calculated", {
      recipeId,
      quality
    })
  }

  /**
   * Buy an upgrade
   * @param upgradeId ID of the upgrade to buy
   */
  public buyUpgrade(upgradeId: string): void {
    this.container.stateManager.purchaseUpgrade(upgradeId)
  }

  // STORE MANAGEMENT METHODS

  /**
   * Get all available locations
   */
  public getLocations(): Record<string, Location> {
    const state = this.getState();
    return state.locations || {};
  }
  
  /**
   * Get the active location
   */
  public getActiveLocation(): Location | null {
    return this.container.storeManager.getActiveLocation(this.getState());
  }
  
  /**
   * Set the active location
   * @param locationId ID of the location to set as active
   */
  public setActiveLocation(locationId: string): void {
    const state = this.getState();
    const updatedState = this.container.storeManager.setActiveLocation(state, locationId);
    this.container.stateManager.updateState(updatedState);
  }
  
  /**
   * Purchase or rent a location
   * @param locationId ID of the location to acquire
   * @param shouldBuy True to buy, false to rent
   */
  public acquireLocation(locationId: string, shouldBuy: boolean): void {
    const state = this.getState();
    const updatedState = this.container.storeManager.acquireLocation(state, locationId, shouldBuy);
    this.container.stateManager.updateState(updatedState);
  }
  
  /**
   * Unlock a new location type
   * @param locationId ID of the location to unlock
   */
  public unlockLocation(locationId: string): void {
    const state = this.getState();
    const updatedState = this.container.storeManager.unlockLocation(state, locationId);
    this.container.stateManager.updateState(updatedState);
  }
  
  /**
   * Get all available equipment
   */
  public getEquipment(): Record<string, Equipment> {
    const state = this.getState();
    return state.equipment || {};
  }
  
  /**
   * Get equipment installed at a specific location
   * @param locationId ID of the location to check
   */
  public getEquipmentAtLocation(locationId: string): Equipment[] {
    return this.container.storeManager.getEquipmentAtLocation(this.getState(), locationId);
  }
  
  /**
   * Purchase a piece of equipment
   * @param equipmentId ID of the equipment to purchase
   */
  public purchaseEquipment(equipmentId: string): void {
    const state = this.getState();
    const updatedState = this.container.storeManager.purchaseEquipment(state, equipmentId);
    this.container.stateManager.updateState(updatedState);
  }
  
  /**
   * Install equipment at a location
   * @param equipmentId ID of the equipment to install
   * @param locationId ID of the location to install at
   */
  public installEquipment(equipmentId: string, locationId: string): void {
    const state = this.getState();
    const updatedState = this.container.storeManager.installEquipment(state, equipmentId, locationId);
    this.container.stateManager.updateState(updatedState);
  }
  
  /**
   * Uninstall equipment from its current location
   * @param equipmentId ID of the equipment to uninstall
   */
  public uninstallEquipment(equipmentId: string): void {
    const state = this.getState();
    const updatedState = this.container.storeManager.uninstallEquipment(state, equipmentId);
    this.container.stateManager.updateState(updatedState);
  }
  
  /**
   * Get all ingredient upgrades
   */
  public getIngredientUpgrades(): Record<string, IngredientUpgrade> {
    const state = this.getState();
    return state.ingredientUpgrades || {};
  }
  
  /**
   * Purchase an ingredient upgrade
   * @param upgradeId ID of the upgrade to purchase
   */
  public purchaseIngredientUpgrade(upgradeId: string): void {
    const state = this.getState();
    const updatedState = this.container.storeManager.purchaseIngredientUpgrade(state, upgradeId);
    this.container.stateManager.updateState(updatedState);
  }
  
  /**
   * Calculate equipment bonuses for the current active location
   */
  public calculateEquipmentBonuses(): { efficiency: number, quality: number } {
    const state = this.getState();
    if (!state.activeLocationId) return { efficiency: 0, quality: 0 };
    return this.container.storeManager.calculateEquipmentBonuses(state, state.activeLocationId);
  }
  
  /**
   * Calculate ingredient quality bonus from upgrades
   * @param ingredientId ID of the ingredient to check
   */
  public calculateIngredientBonus(ingredientId: string): number {
    return this.container.storeManager.calculateIngredientBonus(this.getState(), ingredientId);
  }
  
  /**
   * Get daily expenses (rent and maintenance)
   */
  public getDailyExpenses(): { rent: number, maintenance: number } {
    return this.container.storeManager.calculateDailyExpenses(this.getState());
  }

  // FRANCHISE MANAGEMENT METHODS
  
  /**
   * Get franchise statistics
   */
  public getFranchiseStats(): FranchiseData {
    return this.container.franchiseManager.getFranchiseStats();
  }
  
  /**
   * Get current location
   */
  public getCurrentLocation(): Location | undefined {
    return this.container.franchiseManager.getCurrentLocation();
  }
  
  /**
   * Get all available locations
   */
  public getAllLocations(): Location[] {
    return this.container.franchiseManager.getAllLocations();
  }
  
  /**
   * Switch to a different location
   * @param locationId ID of the location to switch to
   */
  public switchLocation(locationId: string): boolean {
    return this.container.franchiseManager.switchLocation(locationId);
  }
  
  /**
   * Unlock a new franchise location
   * @param location Location to unlock
   */
  public unlockNewLocation(location: Location): boolean {
    return this.container.franchiseManager.unlockNewLocation(location);
  }
  
  /**
   * Upgrade franchise management level
   * @param levels Number of levels to upgrade
   */
  public upgradeManagement(levels: number = 1): boolean {
    return this.container.franchiseManager.upgradeManagement(levels);
  }
  
  /**
   * Upgrade staff quality level
   * @param levels Number of levels to upgrade
   */
  public upgradeStaffQuality(levels: number = 1): boolean {
    return this.container.franchiseManager.upgradeStaffQuality(levels);
  }
  
  /**
   * Upgrade marketing level
   * @param levels Number of levels to upgrade
   */
  public upgradeMarketing(levels: number = 1): boolean {
    return this.container.franchiseManager.upgradeMarketing(levels);
  }
  
  /**
   * Collect franchise revenue
   */
  public collectFranchiseRevenue(): number {
    return this.container.franchiseManager.collectFranchiseRevenue();
  }
  
  /**
   * Get upgrades for a specific location
   * @param locationId ID of the location
   */
  public getLocationUpgrades(locationId: string): any {
    return this.container.franchiseManager.getLocationUpgrades(locationId);
  }
  
  /**
   * Increase franchise reputation
   * @param amount Amount to increase reputation by
   */
  public increaseFranchiseReputation(amount: number): void {
    this.container.franchiseManager.increaseReputation(amount);
  }

  /**
   * Calculate the quality of a recipe based on ingredients and equipment
   * @param state Current game state
   * @param recipeId ID of the recipe to calculate quality for
   * @returns Quality rating from 0-5
   */
  public calculateRecipeQuality(state: GameState, recipeId: string): number {
    // If no state is provided, use the current state
    const gameState = state || this.getState();
    
    // Get the recipe
    const recipe = gameState.recipes[recipeId];
    if (!recipe) return 0;
    
    // Base quality starts at 2.5 (average)
    let qualityRating = 2.5;
    
    // Factor 1: Ingredient quality and freshness
    const ingredientQuality = this.calculateIngredientQuality(gameState, recipe.ingredients);
    
    // Factor 2: Equipment bonuses
    const equipmentBonus = this.calculateEquipmentBonuses().quality;
    
    // Factor 3: Recipe balance (ratio of ingredients)
    const balanceScore = this.calculateRecipeBalance(recipe.ingredients);
    
    // Combine factors with different weights
    qualityRating += ingredientQuality * 0.4; // 40% weight on ingredients
    qualityRating += equipmentBonus * 0.3;    // 30% weight on equipment
    qualityRating += balanceScore * 0.3;      // 30% weight on balance
    
    // Clamp between 0-5
    return Math.max(0, Math.min(5, qualityRating));
  }
  
  /**
   * Calculate the quality contribution from ingredients
   * @private
   * @param state Current game state
   * @param ingredients Ingredients used in the recipe
   * @returns Quality score contribution (-1 to +1)
   */
  private calculateIngredientQuality(state: GameState, ingredients: Record<string, number>): number {
    let totalQuality = 0;
    let totalWeight = 0;
    
    // Calculate weighted quality based on ingredient amounts
    for (const [ingredientId, amount] of Object.entries(ingredients)) {
      const ingredient = state.ingredients[ingredientId];
      if (!ingredient) continue;
      
      // Get any upgrade bonuses for this ingredient
      const upgradeBonus = this.calculateIngredientBonus(ingredientId);
      
      // Quality is a value between -1 and 1
      // Higher values mean better ingredients
      const baseQuality = ingredient.quality || 0;
      const finalQuality = baseQuality + upgradeBonus;
      
      // Weight by amount
      totalQuality += finalQuality * amount;
      totalWeight += amount;
    }
    
    // Normalize to -1 to 1 range
    return totalWeight > 0 ? totalQuality / totalWeight : 0;
  }
  
  /**
   * Calculate a score based on the balance of ingredients in the recipe
   * @private
   * @param ingredients Ingredients used in the recipe
   * @returns Balance score (-0.5 to +0.5)
   */
  private calculateRecipeBalance(ingredients: Record<string, number>): number {
    // Simple implementation: recipes with more ingredients tend to be better
    const ingredientCount = Object.keys(ingredients).length;
    
    // Count ingredients that have significant amount (>0.1)
    const significantIngredients = Object.values(ingredients).filter(amount => amount >= 0.1).length;
    
    // Calculate variety score (more variety is better, up to a point)
    let varietyScore = 0;
    
    if (significantIngredients >= 4) varietyScore = 0.5;  // Excellent variety
    else if (significantIngredients === 3) varietyScore = 0.3;  // Good variety
    else if (significantIngredients === 2) varietyScore = 0.1;  // Adequate variety
    else varietyScore = -0.2;  // Poor variety
    
    return varietyScore;
  }
}
