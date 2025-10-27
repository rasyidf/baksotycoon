# Resource Manager (`ResourceManager.ts`)

Manages game resources, primarily ingredients for recipes.

*Note: The actual code for `ResourceManager.ts` was not provided in the context. This documentation is based on its likely responsibilities within the game structure and interactions seen in other managers.*

## Overview

The `ResourceManager` is responsible for:
- Tracking the inventory levels of all ingredients used in recipes.
- Handling the purchasing of new ingredients and deducting the cost from the player's money.
- Deducting ingredients from inventory when recipes are sold.
- Notifying the system when ingredients are used, purchased, or run out of stock.
- Potentially managing other resources like equipment durability or special items.

## Key Concepts

- **Ingredient:** (Assumed type, likely from `../types`) Represents a resource item needed for recipes (e.g., 'Meat', 'Noodles', 'Spices'). Properties might include `id`, `name`, `currentStock`, `purchasePrice`, `qualityLevel`.
- **Inventory:** The collection of all ingredients and their current stock levels, likely stored within the `GameState`.

## Core Methods (Speculative)

- **`setEventBus(eventBus: EventEmitter<GameEvents>): void`**: Connects the manager to the main game event bus.
- **`initializeResourceState(state: GameState): GameState`**: Sets up the initial inventory/resource structure within the game state if it doesn't exist.
- **`getIngredientStock(ingredientId: string): number`**: Returns the current stock level for a specific ingredient.
- **`hasEnoughIngredients(recipeId: string, state: GameState): boolean`**: Checks if there is enough stock of all required ingredients to make a specific recipe.
- **`useIngredients(recipeId: string, state: GameState): GameState`**: Deducts the required ingredients for a recipe from the inventory in the game state. Emits `resource:ingredient:used` for each ingredient and potentially `resource:outOfStock` if an ingredient runs out. Returns the updated state.
- **`purchaseIngredient(ingredientId: string, amount: number, state: GameState): GameState`**: Adds a specified amount to an ingredient's stock and deducts the total cost from `state.money`. Emits `resource:ingredient:purchased` and `state:money:change`. Returns the updated state.
- **`getIngredientPrice(ingredientId: string): number`**: Returns the current purchase price for an ingredient.
- **`getAllIngredients(state: GameState): Ingredient[]`**: Returns a list of all available ingredients and their current status.

## Event Handling

- Connects to the main `EventEmitter` via `setEventBus`.
- Emits:
    - `resource:ingredient:used`: When ingredients are consumed for a sale. Includes `ingredientId`, `amount` used, and `remaining` stock.
    - `resource:ingredient:purchased`: When new ingredients are bought. Includes `ingredientId`, `amount` purchased, and `cost`.
    - `resource:outOfStock`: When an ingredient's stock reaches zero. Includes `ingredientId`.

## Integration

- Used by `GameManager` during `processSale` to check for and consume ingredients.
- Used by the UI to display current ingredient stock levels and allow purchasing.
- Modifies the `GameState` (inventory levels, money).
- Interacts with the `EventBus` to signal changes in resource status.
