# Event Manager (`EventManager.ts`)

Manages random in-game events that can affect the game state.

## Overview

The `EventManager` is responsible for:
- Storing a list of possible random game events (`GameEvent`).
- Periodically triggering random events based on a probability chance.
- Applying the effects of triggered events to the game state.
- Notifying the system when an event occurs.

## Key Concepts

- **GameEvent:** An interface representing a random event. It includes:
    - `type`: A string identifier for the event type.
    - `message`: A description of the event shown to the player.
    - `effect`: A function that takes the current `GameState` and returns the modified `GameState` after applying the event's effects.
- **Default Events:** A predefined list of `GameEvent` objects (imported from `../constants`).

## Core Methods

- **`setEventBus(eventBus: EventEmitter<GameEvents>): void`**: Connects the manager to the main game event bus for emitting notifications.
- **`getRandomEvent(): GameEvent | null`**: Determines if a random event should occur (based on a fixed probability, e.g., 10% chance per call) and returns a randomly selected `GameEvent` from the list, or `null` if no event occurs.
- **`applyEvent(event: GameEvent, state: GameState): GameState`**: Takes a `GameEvent` and the current `GameState`, applies the event's `effect` function, emits an `event:occurred` notification via the event bus, and returns the updated `GameState`.
- **`processDailyEvents(state: GameState): GameState`**: Intended to be called once per game day. It calls `getRandomEvent` and, if an event occurs, calls `applyEvent` and adds the event message to the player's feedback list in the game state.

## Event Handling

- Connects to the main `EventEmitter` via `setEventBus`.
- Emits:
    - `event:occurred`: When a random event is triggered and applied. Includes the event `type` and `message`.

## Integration

- Typically instantiated within the `GameContainer` or `GameEngine`.
- Called by the main game loop (e.g., at the end of each day via `processDailyEvents`) to potentially trigger and apply events.
- Modifies the `GameState`.
- Uses the event bus to notify other parts of the system (like the UI) about occurred events.
