import { EventEmitter } from "../events/EventEmitter"
import type { GameEvents } from "../events/GameEvents"
import { Customer, GameState, MenuCategory } from "../types"
import { 
  AVERAGE_REPUTATION, 
  BASE_PRICE, 
  POSITIVE_FEEDBACK_CHANCE,
  CUSTOMER_SERVING_BASE_DELAY,
  CUSTOMER_SERVING_RANDOM_DELAY,
  OUT_OF_STOCK_MESSAGE
} from "../constants"
import CustomerManager from "./CustomerManager"
import StateManager from "./StateManager"
import WeatherManager from "./WeatherManager"
import ResourceManager from "./ResourceManager"
import { ITimer } from "../ITimer"
import { IGameRenderer } from "../renderers/IGameRenderer"

/**
 * GameManager handles core game mechanics including customer generation,
 * recipe quality calculations, and sales processing
 */
export default class GameManager {
  private eventBus: EventEmitter<GameEvents>
  private customerManager: CustomerManager
  private stateManager: StateManager
  private weatherManager: WeatherManager
  private resourceManager: ResourceManager
  private timer: ITimer
  private renderer: IGameRenderer

  constructor(
    eventBus: EventEmitter<GameEvents>,
    customerManager: CustomerManager,
    stateManager: StateManager,
    weatherManager: WeatherManager,
    timer: ITimer,
    renderer: IGameRenderer,
    resourceManager: ResourceManager
  ) {
    this.eventBus = eventBus
    this.customerManager = customerManager
    this.stateManager = stateManager
    this.weatherManager = weatherManager
    this.resourceManager = resourceManager
    this.timer = timer
    this.renderer = renderer

    // Connect event handlers
    this.setupEventHandlers()
  }

  /**
   * Set up event handlers for various game events
   */
  private setupEventHandlers(): void {
    // Handle customer abandonment
    this.customerManager.events.on("customer:abandon", (customer) => {
      this.handleCustomerAbandonment(customer)
    })
  }

  /**
   * Handle customer abandonment (when patience runs out)
   */
  private handleCustomerAbandonment(customer: Customer): void {
    // Add feedback message
    this.stateManager.addCustomerFeedback(`${customer.name} got impatient and left!`)
    
    // Tell renderer to remove this customer
    this.renderer.removeCustomer(customer.id)
    
    // Update reputation (negative impact)
    this.stateManager.updateReputation(-0.05, 'customer abandoned')
  }

  /**
   * Calculate the quality of a recipe considering all factors
   * @param gameState Current game state
   * @param recipeId ID of the recipe to calculate quality for
   */
  public calculateRecipeQuality(gameState: GameState, recipeId?: string): number {
    const actualRecipeId = recipeId || gameState.activeRecipe
    const recipe = gameState.recipes[actualRecipeId]
    
    if (!recipe) return 0
    
    let quality = recipe.baseAppeal

    // Apply quality upgrades
    Object.values(gameState.upgrades)
      .filter((upgrade) => upgrade.purchased && upgrade.effect.type === "quality")
      .forEach((upgrade) => {
        quality += upgrade.effect.value
      })

    return Math.min(5, quality)
  }

  /**
   * Get all available menu items for a specific category
   * @param gameState Current game state
   * @param category Menu category to filter by
   */
  public getMenuItems(gameState: GameState, category?: MenuCategory): string[] {
    const result: string[] = []
    
    for (const [recipeId, recipe] of Object.entries(gameState.recipes)) {
      if (recipe.isAvailable && (!category || recipe.category === category)) {
        result.push(recipeId)
      }
    }
    
    return result
  }

  /**
   * Process a sale when a customer buys
   * @param customer The customer making the purchase
   * @param gameState Current game state
   * @param recipeId The ID of the recipe being purchased
   */
  public processSale(customer: Customer, gameState: GameState, recipeId?: string): void {
    const actualRecipeId = recipeId || gameState.activeRecipe
    const recipe = gameState.recipes[actualRecipeId]
    
    if (!recipe) {
      this.eventBus.emit("error", { message: "Invalid recipe selected" })
      return
    }
    
    // Get price for this menu item
    const price = gameState.menuPrices[actualRecipeId] || gameState.currentPrice
    
    // Record the sale in state manager
    this.stateManager.recordSaleWithRecipe(actualRecipeId, price, recipe.ingredients)

    // Consume ingredients
    for (const [ingredientId, amount] of Object.entries(recipe.ingredients)) {
      this.stateManager.updateIngredientQuantity(ingredientId, -amount, 'used')
    }

    // Check if we're out of ingredients
    if (!this.resourceManager.hasEnoughIngredientsForRecipe(gameState, actualRecipeId)) {
      this.stateManager.addCustomerFeedback(OUT_OF_STOCK_MESSAGE)
      
      // Find which ingredient we're out of
      const missingIngredients = this.resourceManager.getMissingIngredients(gameState, actualRecipeId)
      
      for (const ingredientId of missingIngredients) {
        this.eventBus.emit("resource:outOfStock", { ingredientId })
      }
    }

    // Add positive feedback occasionally
    if (Math.random() < POSITIVE_FEEDBACK_CHANCE) {
      const recipeQuality = this.calculateRecipeQuality(gameState, actualRecipeId)
      const feedback = customer.generateFeedback(price, recipeQuality)
      this.stateManager.addCustomerFeedback(feedback)
      
      // Emit feedback event
      this.eventBus.emit("customer:feedback", {
        customer,
        message: feedback
      })
    }

    // Emit money change event for direct feedback
    this.eventBus.emit("state:money:change", {
      amount: price,
      newTotal: gameState.money + gameState.dailyStats.profit
    })
  }

  /**
   * Process the next customer in queue
   */
  public processNextCustomerInQueue(): void {
    const gameState = this.stateManager.getState()

    // Get the next customer from the queue
    const customer = this.customerManager.getNextCustomer()
    if (!customer) return
    
    // Select a recipe based on customer preferences or the active recipe
    const recipeId = this.selectRecipeForCustomer(customer, gameState)
    
    // If no suitable recipe is available, customer leaves
    if (!recipeId) {
      this.handleCustomerWithNoSuitableItems(customer)
      return
    }
    
    // Check if we have enough ingredients to make this item
    if (!this.resourceManager.hasEnoughIngredientsForRecipe(gameState, recipeId)) {
      this.stateManager.addCustomerFeedback(OUT_OF_STOCK_MESSAGE)
      
      // Handle as rejection
      this.handleCustomerRejection(customer, gameState, recipeId)
      return
    }
    
    // Calculate quality of selected recipe
    const recipeQuality = this.calculateRecipeQuality(gameState, recipeId)
    
    // Get the price for this menu item
    const price = gameState.menuPrices[recipeId] || gameState.currentPrice
    
    // Apply weather effect to willingness to buy
    const currentWeather = this.weatherManager.getCurrentWeather()
    const adjustedPrice = price * (1 / currentWeather.priceModifier)
    
    // Determine if customer will buy
    const willBuy = customer.willBuy(adjustedPrice, recipeQuality)
    
    // Process purchase for game state (independent of visuals)
    if (willBuy) {
      // Emit purchase event
      this.eventBus.emit("customer:purchase", {
        customer,
        price,
        quality: recipeQuality
      })
      
      // Customer buys the menu item
      this.processSale(customer, gameState, recipeId)
    } else {
      this.handleCustomerRejection(customer, gameState, recipeId)
    }
    
    // Tell renderer this customer is being served
    this.renderer.serveCustomer(customer.id, willBuy)
    
    // Emit event that customer was served
    this.eventBus.emit("customer:served", { customer, willBuy })
    
    // Schedule processing the next customer
    this.timer.setTimeout(() => {
      this.processNextCustomerInQueue()
    }, CUSTOMER_SERVING_BASE_DELAY + Math.random() * CUSTOMER_SERVING_RANDOM_DELAY)
  }

  /**
   * Handle customer rejection (when they don't want to buy)
   */
  private handleCustomerRejection(customer: Customer, gameState: GameState, recipeId: string): void {
    // Get the price for this menu item
    const price = gameState.menuPrices[recipeId] || gameState.currentPrice
    const recipeQuality = this.calculateRecipeQuality(gameState, recipeId)
    
    // Emit reject event
    this.eventBus.emit("customer:reject", {
      customer,
      price,
      quality: recipeQuality
    })
    
    // Customer leaves without buying
    const feedback = customer.generateFeedback(price, recipeQuality)
    this.stateManager.addCustomerFeedback(feedback)
    
    // Emit feedback event
    this.eventBus.emit("customer:feedback", {
      customer,
      message: feedback
    })
  }
  
  /**
   * Handle customer when no suitable items are available
   */
  private handleCustomerWithNoSuitableItems(customer: Customer): void {
    this.stateManager.addCustomerFeedback(`${customer.name} couldn't find what they wanted and left.`)
    
    // Tell renderer to remove this customer
    this.renderer.removeCustomer(customer.id)
    
    // Schedule processing the next customer
    this.timer.setTimeout(() => {
      this.processNextCustomerInQueue()
    }, CUSTOMER_SERVING_BASE_DELAY)
  }
  
  /**
   * Select a recipe for a customer based on their preferences
   * @returns recipeId or null if no suitable recipe
   */
  private selectRecipeForCustomer(customer: Customer, gameState: GameState): string | null {
    // If customer has specific preferences, try to match them
    if (customer.preferences && customer.preferences.length > 0) {
      // Get available recipes matching customer's preferred categories
      const availableRecipes: string[] = []
      
      for (const category of customer.preferences) {
        const recipes = this.resourceManager.getMenuItemsByCategory(gameState, category)
        availableRecipes.push(...Object.keys(recipes))
      }
      
      // If we have matching recipes, pick one randomly
      if (availableRecipes.length > 0) {
        const randomIndex = Math.floor(Math.random() * availableRecipes.length)
        return availableRecipes[randomIndex]
      }
    }
    
    // Default to active recipe if no preference match or customer has no preferences
    return gameState.activeRecipe
  }

  /**
   * Generate a new customer and add them to the queue
   * @param gameState Current game state
   */
  public generateCustomer(gameState: GameState): void {
    const customer = this.customerManager.generateCustomer()
    
    // Assign random menu preferences to customer
    this.assignMenuPreferences(customer)
    
    // Emit customer generated event
    this.eventBus.emit("customer:generated", customer)
    
    // Add customer to queue and track waiting time
    const queueLength = this.customerManager.addToQueue(customer, this.timer.now())
    this.eventBus.emit("customer:queue", { 
      customer, 
      position: queueLength 
    })

    // Select a recipe based on customer preferences or the active recipe
    const recipeId = this.selectRecipeForCustomer(customer, gameState)
    
    if (!recipeId) {
      // No suitable recipe for this customer
      this.handleCustomerWithNoSuitableItems(customer)
      return
    }

    // Calculate the quality of selected recipe
    const recipeQuality = this.calculateRecipeQuality(gameState, recipeId)
    
    // Emit recipe quality calculated event
    this.eventBus.emit("recipe:quality:calculated", {
      recipeId,
      quality: recipeQuality
    })

    // Apply weather effect to willingness to buy
    const currentWeather = this.weatherManager.getCurrentWeather()
    const price = gameState.menuPrices[recipeId] || gameState.currentPrice
    
    const willBuyFunction = (itemPrice: number, quality: number) => {
      // Adjust price sensitivity based on weather
      const adjustedPrice = itemPrice * (1 / currentWeather.priceModifier)
      return customer.willBuy(adjustedPrice, quality)
    }

    // Determine if the customer will buy (this is for game logic)
    const willBuy = willBuyFunction(price, recipeQuality)

    // Let the renderer handle the visual representation
    this.renderer.addCustomer(customer, price, recipeQuality)
    
    // Emit customer arrived event (for any components that need to know)
    this.eventBus.emit("customer:arrived", customer)
    
    // Process next customer in queue
    this.processNextCustomerInQueue()
  }
  
  /**
   * Assign random menu preferences to a customer
   * This makes customers prefer certain types of menu items
   */
  private assignMenuPreferences(customer: Customer): void {
    // Define probabilities for each number of categories
    const probabilities = [0.6, 0.3, 0.1]; // 60% 1 category, 30% 2 categories, 10% all categories
    
    // Choose how many categories based on probabilities
    let numCategories = 1;
    const rand = Math.random();
    let cumulativeProbability = 0;
    
    for (let i = 0; i < probabilities.length; i++) {
      cumulativeProbability += probabilities[i];
      if (rand <= cumulativeProbability) {
        numCategories = i + 1;
        break;
      }
    }
    
    // All available categories
    const categories = Object.values(MenuCategory);
    
    // Shuffle categories array
    const shuffledCategories = [...categories].sort(() => Math.random() - 0.5);
    
    // Assign the first N categories to customer preferences
    customer.preferences = shuffledCategories.slice(0, numCategories);
  }
  
  /**
   * Calculate total customers that should be generated for the day
   * based on reputation, price, weather, and upgrades
   */
  public calculateDailyCustomers(gameState: GameState, baseCustomers: number): number {
    // Calculate how many customers we'll get based on reputation, price, and upgrades
    const reputationMultiplier = gameState.reputation / AVERAGE_REPUTATION
    
    // Calculate average menu price for price multiplier
    const activeMenuItems = this.getMenuItems(gameState)
    let avgPrice = BASE_PRICE
    
    if (activeMenuItems.length > 0) {
      let totalPrice = 0
      for (const recipeId of activeMenuItems) {
        totalPrice += gameState.menuPrices[recipeId] || gameState.currentPrice
      }
      avgPrice = totalPrice / activeMenuItems.length
    }
    
    const priceMultiplier = 1 - (avgPrice - BASE_PRICE) / BASE_PRICE

    // Apply upgrade effects
    let appealBoost = 1
    Object.values(gameState.upgrades)
      .filter((upgrade) => upgrade.purchased && upgrade.effect.type === "appeal")
      .forEach((upgrade) => {
        appealBoost += upgrade.effect.value
      })

    // Apply weather effects on customer numbers
    const weatherAdjustedCustomers = this.weatherManager.applyCustomerModifier(
      baseCustomers * reputationMultiplier * priceMultiplier * appealBoost
    )
    
    return Math.floor(weatherAdjustedCustomers)
  }
  
  /**
   * Set price for a menu item
   */
  public setMenuItemPrice(recipeId: string, price: number): void {
    this.stateManager.setMenuItemPrice(recipeId, price)
  }
  
  /**
   * Add a new menu item
   */
  public addMenuItem(recipeId: string): boolean {
    const state = this.stateManager.getState()
    const recipe = state.recipes[recipeId]
    
    if (!recipe || recipe.isAvailable) return false
    
    // Check if all required ingredients exist
    if (!this.resourceManager.canAddToMenu(state, recipeId)) {
      return false
    }
    
    // Mark recipe as available
    this.stateManager.setRecipeAvailability(recipeId, true)
    
    return true
  }
  
  /**
   * Remove a menu item
   */
  public removeMenuItem(recipeId: string): boolean {
    const state = this.stateManager.getState()
    const recipe = state.recipes[recipeId]
    
    if (!recipe || !recipe.isAvailable) return false
    
    // Mark recipe as unavailable
    this.stateManager.setRecipeAvailability(recipeId, false)
    
    return true
  }
}