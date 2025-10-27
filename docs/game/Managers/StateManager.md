# State Manager (`StateManager.ts`)

Manages the central game state object.

*Note: The actual code for `StateManager.ts` was not provided in the context. This documentation is based on its likely responsibilities and common patterns for state management.*

## Overview

The `StateManager` is the central authority for accessing and modifying the game's state (`GameState`). Its primary roles are:
- Holding the single source of truth for the entire game state.
- Providing methods to safely read parts or all of the game state.
- Providing methods to update the game state.
- Emitting events whenever the state changes to notify other parts of the application (like the UI).
- Potentially handling saving and loading the game state.

## Key Concepts

- **GameState:** (Type defined in `../types`) A large object containing all the data that defines the current status of the game. This includes player money, reputation, day, time, inventory, staff, unlocked recipes, upgrades, achievements, customer queue status, location data, franchise data, etc.
- **Immutability (Potential):** Good state management often involves treating the state as immutable. Updates create a *new* state object rather than modifying the existing one in place. This helps prevent bugs and makes state changes easier to track. The use of `JSON.parse(JSON.stringify(state))` in other managers suggests this pattern might be intended or partially used.

## Core Methods (Speculative)

- **`constructor(initialState: GameState, eventBus: EventEmitter<GameEvents>)`**: Initializes the manager with the starting game state and a reference to the event bus.
- **`getState(): GameState`**: Returns a copy (or immutable reference) of the current game state.
- **`updateState(newState: GameState | ((prevState: GameState) => GameState))`**: Updates the game state. It might accept a complete new state object or a function that takes the previous state and returns the new state. After updating, it emits the `state:update` event with the new state.
- **`setStateProperty(key: keyof GameState, value: any)`**: A more granular way to update a specific top-level property of the game state. Still emits `state:update`.
- **`loadState(savedState: GameState)`**: Replaces the current state with a loaded state (e.g., from local storage or a file). Emits `state:update`.
- **`resetState(initialState: GameState)`**: Resets the state back to a provided initial state (e.g., for starting a new game). Emits `state:update`.

## Event Handling

- Requires the main `EventEmitter` (`eventBus`) during construction.
- Emits:
    - `state:update`: Whenever any part of the game state is changed via the manager's methods. The payload is the complete new `GameState` object.

## Integration

- A fundamental component, likely instantiated early in the `GameContainer`.
- Provided as a dependency to most other managers (`GameManager`, `ResourceManager`, `StaffManager`, etc.) who need to read or modify the game state.
- The `GameContext` in the UI layer subscribes to the `state:update` event to re-render components when the game state changes.
- The `GameEngine` likely uses it to get the current state for its update loop and passes state updates back through the manager.
