# Game Manager (`GameManager.ts`)

Handles core gameplay mechanics related to customers, sales, and recipes within the active location.

## Overview

The `GameManager` acts as a central coordinator for the moment-to-moment gameplay loop when the player is actively managing a location. It integrates several other managers to handle:
- Customer generation and processing.
- Calculating the quality of recipes based on ingredients and upgrades.
- Processing sales transactions when customers purchase items.
- Managing the menu items available for sale.

*Note: Based on the constructor parameters shown in `GameContainer.ts`, the `GameManager` likely takes `eventBus`, `customerManager`, `stateManager`, `weatherManager`, `timer`, `renderer`, and `resourceManager` as dependencies, although the provided snippet for `GameManager.ts` itself doesn't show the full constructor.*

## Core Methods

- **`calculateRecipeQuality(gameState: GameState, recipeId?: string): number`**: Determines the quality score (likely on a 1-5 scale) of a specific recipe based on the current game state (e.g., ingredient quality upgrades, staff skills, equipment).
- **`getMenuItems(gameState: GameState, category?: MenuCategory): string[]`**: Returns a list of recipe IDs currently available on the menu, optionally filtered by category.
- **`processSale(customer: Customer, gameState: GameState, recipeId?: string): void`**: Handles the transaction when a customer decides to buy. This likely involves:
    - Checking if the customer `willBuy` based on price and quality.
    - If buying, deducting ingredients via `ResourceManager`.
    - Adding money to `gameState.money`.
    - Updating sales statistics (`gameState.totalSales`, `gameState.dailyStats.sales`).
    - Incrementing `gameState.customersServed`.
    - Generating customer feedback.
    - Emitting relevant events (`customer:purchase`, `customer:feedback`, `resource:ingredient:used`, `state:money:change`).
    - If not buying, potentially emitting `customer:reject`.
- **`processNextCustomerInQueue(): void`**: Likely retrieves the next customer from the `CustomerManager` queue and initiates the sales process (e.g., calls `processSale`).
- **`generateCustomer(gameState: GameState): void`**: Triggers the `CustomerManager` to generate a new customer and potentially add them to the queue. The frequency might be influenced by game state factors (reputation, marketing, time of day, weather).
- **`calculateDailyCustomers(gameState: GameState, baseCustomers: number): number`**: Calculates the expected number of customers for the current day based on various factors (reputation, weather, events, marketing).
- **`setMenuItemPrice(recipeId: string, price: number): void`**: Updates the selling price for a specific menu item in the game state. Likely emits `menu:price:changed`.
- **`addMenuItem(recipeId: string): boolean`**: Adds a recipe to the active menu. Likely emits `menu:item:added`.
- **`removeMenuItem(recipeId: string): boolean`**: Removes a recipe from the active menu. Likely emits `menu:item:removed`.

## Event Handling

- Relies heavily on the `EventEmitter` (`eventBus`) passed during construction.
- Emits various events reflecting gameplay actions (e.g., `customer:purchase`, `customer:reject`, `customer:feedback`, `state:money:change`, `menu:item:added`, `menu:item:removed`, `menu:price:changed`).
- Listens for events from other managers (e.g., `customer:arrived` to trigger processing).

## Integration

- Central component orchestrating the active gameplay loop.
- Uses `CustomerManager` for customer generation and queue handling.
- Uses `StateManager` to read and update the `GameState`.
- Uses `WeatherManager` (likely to influence customer generation).
- Uses `ResourceManager` to consume ingredients during sales.
- Uses `ITimer` for timing-related actions (though not explicitly shown in the snippet).
- Interacts with the `EventBus` extensively.
- Its methods are likely called by the main `GameEngine` loop or in response to UI interactions (like changing prices).
