import { EventEmitter } from "../events/EventEmitter"
import type { GameEvents } from "../events/GameEvents"
import type { GameState, MenuCategory, Recipe } from "../types"

export default class ResourceManager {
  private eventBus: EventEmitter<GameEvents> | null = null

  /**
   * Connect the ResourceManager to the event bus
   */
  setEventBus(eventBus: EventEmitter<GameEvents>): void {
    this.eventBus = eventBus
  }

  /**
   * Calculate ingredient usage based on sales
   * @param state Current game state 
   * @param recipeId Optional specific recipe to calculate for (defaults to active recipe)
   */
  calculateIngredientUsage(state: GameState, recipeId?: string): Record<string, number> {
    const recipe = recipeId ? state.recipes[recipeId] : state.recipes[state.activeRecipe]
    const usage: Record<string, number> = {}

    if (!recipe) return usage

    for (const [ingredientId, amount] of Object.entries(recipe.ingredients)) {
      usage[ingredientId] = amount * state.dailyStats.sales
    }

    return usage
  }

  /**
   * Calculate costs for a specific recipe
   */
  calculateRecipeCost(state: GameState, recipeId: string): number {
    const recipe = state.recipes[recipeId]
    if (!recipe) return 0

    let cost = 0
    for (const [ingredientId, amount] of Object.entries(recipe.ingredients)) {
      const ingredient = state.ingredients[ingredientId]
      if (ingredient) {
        cost += ingredient.price * amount
      }
    }

    return cost
  }

  /**
   * Calculate daily costs based on ingredients used
   */
  calculateDailyCosts(state: GameState): number {
    // Sum up costs across all recipes sold today
    let totalCost = 0
    
    for (const recipeId in state.recipes) {
      if (state.dailyStats.itemsSold && state.dailyStats.itemsSold[recipeId]) {
        const recipe = state.recipes[recipeId]
        const itemsSold = state.dailyStats.itemsSold[recipeId]
        
        for (const [ingredientId, amountPerItem] of Object.entries(recipe.ingredients)) {
          const ingredient = state.ingredients[ingredientId]
          totalCost += ingredient.price * amountPerItem * itemsSold
        }
      }
    }

    return totalCost
  }

  /**
   * Check if there are enough ingredients to make a specific recipe
   */
  hasEnoughIngredientsForRecipe(state: GameState, recipeId: string): boolean {
    const recipe = state.recipes[recipeId]
    if (!recipe) return false

    for (const [ingredientId, amount] of Object.entries(recipe.ingredients)) {
      if (state.ingredients[ingredientId].quantity < amount) {
        return false
      }
    }

    return true
  }

  /**
   * Check if there are enough ingredients to make the active recipe
   */
  hasEnoughIngredients(state: GameState): boolean {
    return this.hasEnoughIngredientsForRecipe(state, state.activeRecipe)
  }

  /**
   * Get all available menu items by category
   */
  getMenuItemsByCategory(state: GameState, category: MenuCategory): Record<string, Recipe> {
    const result: Record<string, Recipe> = {}
    
    for (const [recipeId, recipe] of Object.entries(state.recipes)) {
      if (recipe.category === category && recipe.isAvailable) {
        result[recipeId] = recipe
      }
    }
    
    return result
  }
  
  /**
   * Get profit margin for a recipe based on its cost and price
   * @returns Profit margin as a percentage
   */
  calculateProfitMargin(state: GameState, recipeId: string): number {
    const cost = this.calculateRecipeCost(state, recipeId)
    const price = state.menuPrices[recipeId] || 0
    
    if (cost === 0 || price === 0) return 0
    
    return ((price - cost) / price) * 100
  }

  /**
   * Check if an item can be added to the menu (required ingredients are available)
   */
  canAddToMenu(state: GameState, recipeId: string): boolean {
    const recipe = state.recipes[recipeId]
    if (!recipe) return false
    
    // Check if all required ingredients exist in inventory
    for (const ingredientId of Object.keys(recipe.ingredients)) {
      if (!state.ingredients[ingredientId]) {
        return false
      }
    }
    
    return true
  }
  
  /**
   * Get a list of missing ingredients for a recipe
   */
  getMissingIngredients(state: GameState, recipeId: string): string[] {
    const recipe = state.recipes[recipeId]
    if (!recipe) return []
    
    const missingIngredients: string[] = []
    
    for (const [ingredientId, requiredAmount] of Object.entries(recipe.ingredients)) {
      const ingredient = state.ingredients[ingredientId]
      
      if (!ingredient) {
        missingIngredients.push(ingredientId)
      } else if (ingredient.quantity < requiredAmount) {
        missingIngredients.push(ingredientId)
      }
    }
    
    return missingIngredients
  }
  
  /**
   * Update recipe ingredients and notify with events
   */
  updateRecipeIngredients(
    state: GameState, 
    recipeId: string, 
    newIngredients: Record<string, number>
  ): boolean {
    const recipe = state.recipes[recipeId]
    if (!recipe) return false
    
    // Update recipe ingredients
    recipe.ingredients = { ...newIngredients }
    
    // Emit event if event bus exists
    if (this.eventBus) {
      this.eventBus.emit('recipe:ingredients:updated', {
        recipeId,
        ingredients: newIngredients,
      })
    }
    
    return true
  }
}
