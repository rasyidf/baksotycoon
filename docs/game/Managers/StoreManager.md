# Store Manager (`StoreManager.ts`)

Manages purchasable items like locations, equipment, and potentially ingredient quality upgrades.

*Note: The actual code for `StoreManager.ts` was not provided in the context. This documentation is based on its likely responsibilities and interactions seen in other managers (`FranchiseManager`, `GameContainer`).*

## Overview

The `StoreManager` acts as an interface for the player to acquire permanent or semi-permanent assets for their business, distinct from consumable resources like ingredients (which are handled by `ResourceManager`). Its responsibilities include:
- Defining available locations, equipment, and potentially other upgrades (like permanent ingredient quality improvements).
- Handling the purchase logic for these items, including checking affordability and updating the game state.
- Managing the installation or application of purchased items (e.g., assigning equipment to a location).
- Calculating and potentially applying passive effects of owned items (e.g., daily rent, maintenance costs).

## Key Concepts

- **Location:** (Assumed type, likely from `../types` or defined here) Represents a purchasable or rentable business location. Properties: `id`, `name`, `purchasePrice`, `rentPrice`, `capacity`, `customerMultiplier`, `availableEquipmentSlots`, `owned`, etc.
- **Equipment:** (Assumed type, likely from `../types` or defined here) Represents purchasable items that provide bonuses or unlock capabilities (e.g., 'Better Stove', 'Larger Freezer', 'Fancy Seating'). Properties: `id`, `name`, `cost`, `effect` (e.g., +quality, +speed, +capacity, +ingredient_storage), `maintenanceCost`, `locationId` (if installed).
- **IngredientUpgrade:** (Assumed type, likely from `../types` or defined here) Represents permanent upgrades to the quality or cost of specific ingredients. Properties: `id`, `name`, `ingredientId`, `cost`, `qualityBonus`, `costReduction`.

## Core Methods (Speculative)

- **`setEventBus(eventBus: EventEmitter<GameEvents>): void`**: Connects the manager to the main game event bus.
- **`initializeStoreState(state: GameState): GameState`**: Sets up the initial store-related data structures within the game state (e.g., lists of available locations, equipment, upgrades; tracking owned items).
- **`purchaseLocation(locationId: string, state: GameState): GameState`**: Handles buying a location. Checks funds, updates `state.money`, marks the location as `owned` in the state. Emits `store:location:purchased` and `state:money:change`. Returns updated state.
- **`rentLocation(locationId: string, state: GameState): GameState`**: Handles renting a location. Checks funds, updates `state.money`, marks location as active/rented. Emits `store:location:rented`. Returns updated state. (May overlap with `FranchiseManager.unlockNewLocation`).
- **`purchaseEquipment(equipmentId: string, state: GameState): GameState`**: Handles buying equipment. Checks funds, updates `state.money`, adds equipment to player's inventory (or directly assigns to active location). Emits `store:equipment:purchased` and `state:money:change`. Returns updated state.
- **`installEquipment(equipmentId: string, locationId: string, state: GameState): GameState`**: Assigns a piece of owned equipment to a specific location. Emits `store:equipment:installed`. Returns updated state.
- **`purchaseIngredientUpgrade(upgradeId: string, state: GameState): GameState`**: Handles buying a permanent ingredient upgrade. Checks funds, updates `state.money`, applies the upgrade effect (potentially modifying base ingredient data or adding a modifier in the state). Emits `store:ingredient:upgraded` and `state:money:change`. Returns updated state.
- **`getAvailableLocations(state: GameState): Location[]`**: Returns locations available for purchase/rent.
- **`getAvailableEquipment(state: GameState): Equipment[]`**: Returns equipment available for purchase.
- **`getOwnedEquipment(state: GameState): Equipment[]`**: Returns equipment owned by the player.
- **`applyDailyExpenses(state: GameState): GameState`**: Calculates and deducts daily costs associated with owned/rented assets (rent, equipment maintenance). Updates `state.money`. Emits `store:expenses:applied` and `state:money:change`. Returns updated state.

## Event Handling

- Connects to the main `EventEmitter` via `setEventBus`.
- Emits:
    - `store:location:purchased`: When a location is bought.
    - `store:location:rented`: When a location is rented.
    - `store:location:unlocked`: (Potentially redundant with purchased/rented) When a location becomes available to the player.
    - `store:equipment:purchased`: When equipment is bought.
    - `store:equipment:installed`: When equipment is assigned to a location.
    - `store:ingredient:upgraded`: When an ingredient upgrade is purchased.
    - `store:expenses:applied`: When daily rent/maintenance is deducted.

## Integration

- Modifies the `GameState` (money, owned locations, owned equipment, upgrade statuses).
- Used by the UI to display available store items and handle purchase actions.
- `FranchiseManager` likely interacts with it to manage locations associated with the franchise system.
- `GameManager` or `ResourceManager` might query it or the state it manages to determine effects of equipment/upgrades on quality, costs, etc.
- Needs to be updated daily (`applyDailyExpenses`) for recurring costs.
