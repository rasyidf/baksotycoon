import { GameState, Ingredient, Recipe, Upgrade, MenuCategory } from '../types'
import { EventEmitter } from '../events/EventEmitter'
import type { GameEvents } from '../events/GameEvents'

/**
 * StateManager class handles all state mutations and ensures
 * immutability and consistency of the game state
 */
export default class StateManager {
  private state: GameState
  private eventBus: EventEmitter<GameEvents>

  constructor(initialState: GameState, eventBus: EventEmitter<GameEvents>) {
    // Create a deep copy of the initial state
    this.state = JSON.parse(JSON.stringify(initialState))

    // Initialize menuPrices if they don't exist
    if (!this.state.menuPrices) {
      this.state.menuPrices = {}
      
      // Set default prices for all recipes based on current price
      for (const recipeId in this.state.recipes) {
        this.state.menuPrices[recipeId] = this.state.currentPrice
      }
    }

    // Initialize itemsSold tracking in dailyStats
    if (!this.state.dailyStats.itemsSold) {
      this.state.dailyStats.itemsSold = {}
    }

    this.eventBus = eventBus
  }

  /**
   * Get current game state (immutable copy)
   */
  getState(): GameState {
    return { ...this.state }
  }

  /**
   * Update the entire state in one operation
   * Useful for external systems like the store manager
   */
  updateState(newState: GameState): void {
    // Save a deep copy
    this.state = JSON.parse(JSON.stringify(newState))
    
    // Emit state update event
    this.emitStateUpdate()
  }

  /**
   * Update money and emit appropriate events
   */
  updateMoney(amount: number, reason: string): void {
    const oldMoney = this.state.money
    // Format to 2 decimal places to avoid floating point issues
    this.state.money = Number.parseFloat((oldMoney + amount).toFixed(2))

    // Emit money change event
    this.eventBus.emit('state:money:change', {
      amount,
      newTotal: this.state.money,
    })

    // Emit state update event
    this.emitStateUpdate()
  }

  /**
   * Update reputation and emit appropriate events
   */
  updateReputation(amount: number, reason: string): void {
    const oldReputation = this.state.reputation
    this.state.reputation = Number.parseFloat(
      Math.max(1, Math.min(5, this.state.reputation + amount)).toFixed(1)
    )

    // Emit reputation change event
    this.eventBus.emit('state:reputation:change', {
      amount,
      newRating: this.state.reputation,
    })

    // Emit state update event
    this.emitStateUpdate()
  }

  /**
   * Update an ingredient's quantity and emit appropriate events
   */
  updateIngredientQuantity(ingredientId: string, amountChange: number, reason: string): void {
    if (!this.state.ingredients[ingredientId]) return

    const oldQuantity = this.state.ingredients[ingredientId].quantity
    const newQuantity = Number.parseFloat((oldQuantity + amountChange).toFixed(2))
    this.state.ingredients[ingredientId].quantity = newQuantity

    // Emit appropriate event based on reason
    if (reason === 'purchase') {
      this.eventBus.emit('resource:ingredient:purchased', {
        ingredientId,
        amount: amountChange,
        cost: amountChange * this.state.ingredients[ingredientId].price,
      })
    } else if (reason === 'used') {
      this.eventBus.emit('resource:ingredient:used', {
        ingredientId,
        amount: -amountChange,
        remaining: newQuantity,
      })
    }

    // Check if out of stock
    if (newQuantity <= 0) {
      this.eventBus.emit('resource:outOfStock', { ingredientId })
    }

    // Emit state update event
    this.emitStateUpdate()
  }

  /**
   * Update a recipe and emit appropriate events
   */
  updateRecipe(recipeId: string, ingredients: Record<string, number>): void {
    if (!this.state.recipes[recipeId]) return

    this.state.recipes[recipeId].ingredients = { ...ingredients }
    this.state.activeRecipe = recipeId

    // Emit recipe update event
    this.eventBus.emit('recipe:update', {
      recipeId,
      ingredients,
    })

    // Emit state update event
    this.emitStateUpdate()
  }

  /**
   * Purchase an upgrade and emit appropriate events
   */
  purchaseUpgrade(upgradeId: string): boolean {
    const upgrade = this.state.upgrades[upgradeId]
    if (!upgrade || upgrade.purchased) return false

    if (this.state.money < upgrade.price) {
      this.eventBus.emit('error', { message: 'Not enough money to buy upgrade' })
      return false
    }

    // Purchase upgrade
    upgrade.purchased = true

    // Deduct money
    this.updateMoney(-upgrade.price, 'purchase upgrade')

    // Emit upgrade purchased event
    this.eventBus.emit('upgrade:purchased', {
      upgradeId,
      upgrade,
    })

    // Emit state update event
    this.emitStateUpdate()
    return true
  }

  /**
   * Set the current price of bakso
   */
  setPrice(price: number): void {
    // Clamp price to valid range to prevent abuse
    const validPrice = Math.max(5000, Math.min(30000, price))
    this.state.currentPrice = validPrice

    // Emit price change event
    this.eventBus.emit('state:price:change', validPrice)

    // Emit state update event
    this.emitStateUpdate()
  }

  /**
   * Set the price of a specific menu item
   * @param recipeId ID of the recipe/menu item
   * @param price New price for the item
   */
  setMenuItemPrice(recipeId: string, price: number): void {
    // Ensure menu prices object exists
    if (!this.state.menuPrices) {
      this.state.menuPrices = {}
    }
    
    // Clamp price to valid range
    const validPrice = Math.max(5000, Math.min(30000, price))
    this.state.menuPrices[recipeId] = validPrice

    // Emit menu price changed event
    this.eventBus.emit('menu:price:changed', { 
      recipeId, 
      price: validPrice 
    })

    // Emit state update event
    this.emitStateUpdate()
  }

  /**
   * Set recipe availability (add/remove from menu)
   * @param recipeId ID of the recipe to update
   * @param isAvailable Whether this recipe should be available on the menu
   */
  setRecipeAvailability(recipeId: string, isAvailable: boolean): void {
    if (!this.state.recipes[recipeId]) return

    const recipe = this.state.recipes[recipeId]
    recipe.isAvailable = isAvailable

    // Emit appropriate event
    if (isAvailable) {
      this.eventBus.emit('menu:item:added', {
        recipeId,
        category: recipe.category
      })
    } else {
      this.eventBus.emit('menu:item:removed', { recipeId })
    }

    // Emit state update event
    this.emitStateUpdate()
  }

  /**
   * Start a new day
   */
  startDay(): boolean {
    if (this.state.dayInProgress) return false

    // Reset daily stats
    this.state.dayInProgress = true
    this.state.dailyStats = {
      sales: 0,
      revenue: 0,
      expenses: 0,
      profit: 0,
      itemsSold: {} // Reset items sold tracking
    }

    // Emit day start event
    this.eventBus.emit('state:day:start', this.getState())
    this.emitStateUpdate()
    return true
  }

  /**
   * End the current day
   */
  endDay(): boolean {
    if (!this.state.dayInProgress) return false

    // Update game state
    this.state.dayInProgress = false
    this.state.day++

    // Add daily profit to money
    const profit = this.state.dailyStats.profit
    this.updateMoney(profit, 'daily profit')

    // Emit day end event
    this.eventBus.emit('state:day:end', this.getState())
    this.eventBus.emit('state:day:progress', 0)
    this.emitStateUpdate()
    return true
  }

  /**
   * Update sales statistics when a sale is made
   * @deprecated Use recordSaleWithRecipe instead
   */
  recordSale(price: number, ingredients: Record<string, number>): void {
    // Update stats
    this.state.dailyStats.sales++
    this.state.dailyStats.revenue += price
    this.state.totalSales++
    this.state.customersServed++

    // Calculate ingredient costs
    let ingredientCost = 0
    for (const [ingredientId, amount] of Object.entries(ingredients)) {
      const ingredient = this.state.ingredients[ingredientId]
      ingredientCost += amount * ingredient.price
    }

    // Update daily expenses and profit
    this.state.dailyStats.expenses = Number.parseFloat(
      (this.state.dailyStats.expenses + ingredientCost).toFixed(2)
    )
    this.state.dailyStats.profit = Number.parseFloat(
      (this.state.dailyStats.revenue - this.state.dailyStats.expenses).toFixed(2)
    )

    this.emitStateUpdate()
  }

  /**
   * Record a sale of a specific recipe
   * @param recipeId ID of the recipe sold
   * @param price Price it was sold for
   * @param ingredients Ingredients used
   */
  recordSaleWithRecipe(recipeId: string, price: number, ingredients: Record<string, number>): void {
    // Initialize itemsSold if needed
    if (!this.state.dailyStats.itemsSold) {
      this.state.dailyStats.itemsSold = {}
    }

    // Track this item in itemsSold
    if (!this.state.dailyStats.itemsSold[recipeId]) {
      this.state.dailyStats.itemsSold[recipeId] = 0
    }
    this.state.dailyStats.itemsSold[recipeId]++

    // Update general stats
    this.state.dailyStats.sales++
    this.state.dailyStats.revenue += price
    this.state.totalSales++
    this.state.customersServed++

    // Calculate ingredient costs
    let ingredientCost = 0
    for (const [ingredientId, amount] of Object.entries(ingredients)) {
      const ingredient = this.state.ingredients[ingredientId]
      ingredientCost += amount * ingredient.price
    }

    // Update daily expenses and profit
    this.state.dailyStats.expenses = Number.parseFloat(
      (this.state.dailyStats.expenses + ingredientCost).toFixed(2)
    )
    this.state.dailyStats.profit = Number.parseFloat(
      (this.state.dailyStats.revenue - this.state.dailyStats.expenses).toFixed(2)
    )

    this.emitStateUpdate()
  }

  /**
   * Add customer feedback to the state
   */
  addCustomerFeedback(feedback: string): void {
    // Add feedback to the beginning of the array
    this.state.customerFeedback = [feedback, ...this.state.customerFeedback].slice(0, 5)
    this.emitStateUpdate()
  }

  /**
   * Check if there are enough ingredients for the current recipe
   */
  hasEnoughIngredients(): boolean {
    const recipe = this.state.recipes[this.state.activeRecipe]

    for (const [ingredientId, amount] of Object.entries(recipe.ingredients)) {
      if (this.state.ingredients[ingredientId].quantity < amount) {
        return false
      }
    }

    return true
  }

  /**
   * Emit state update event
   */
  private emitStateUpdate(): void {
    this.eventBus.emit('state:update', this.getState())
  }
}