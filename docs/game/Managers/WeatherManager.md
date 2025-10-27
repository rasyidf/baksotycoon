# Weather Manager (`WeatherManager.ts`)

Manages the in-game weather conditions and their effects.

*Note: The actual code for `WeatherManager.ts` was not provided in the context. This documentation is based on its likely responsibilities and common patterns.*

## Overview

The `WeatherManager` is responsible for:
- Determining the weather conditions for the current or upcoming game day.
- Storing the current weather state.
- Applying the effects of the current weather to game mechanics (e.g., customer traffic, specific event chances).
- Notifying other systems about weather changes.

## Key Concepts

- **Weather Type:** Different possible weather conditions (e.g., 'Sunny', 'Cloudy', 'Rainy', 'Stormy', 'Hot', 'Cold').
- **Weather Effect:** (Type defined in `../types`) An object describing the current weather and its gameplay modifiers. Might include properties like `type` (string), `customerModifier` (number), `description` (string), `duration` (number).
- **Weather Forecast:** Potentially, the manager could predict weather for future days.

## Core Methods (Speculative)

- **`setEventBus(eventBus: EventEmitter<GameEvents>): void`**: Connects the manager to the main game event bus.
- **`initializeWeatherState(state: GameState): GameState`**: Sets up the initial weather state (e.g., determines weather for Day 1) within the game state.
- **`updateDailyWeather(state: GameState): GameState`**: Determines the weather for the current game day, potentially based on the previous day's weather, season, or random chance. Updates the weather information in the game state. Emits `weather:change`. Returns the updated state.
- **`getCurrentWeather(state: GameState): WeatherEffect | undefined`**: Returns the `WeatherEffect` object representing the current weather conditions from the game state.
- **`getWeatherModifier(effectType: string, state: GameState): number`**: Returns a specific gameplay modifier associated with the current weather (e.g., `getWeatherModifier('customerTraffic', state)` might return 1.0 for sunny, 0.7 for rainy).

## Event Handling

- Connects to the main `EventEmitter` via `setEventBus`.
- Emits:
    - `weather:change`: When the weather condition changes (typically at the start of a new day). The payload is the new `WeatherEffect` object.

## Integration

- Modifies the `GameState` to store the current `WeatherEffect`.
- Needs to be updated daily (`updateDailyWeather`), likely triggered by the `TimeManager`'s `state:day:start` event.
- `GameManager` likely uses `getCurrentWeather` or `getWeatherModifier` to adjust calculations like `calculateDailyCustomers`.
- `EventManager` might have event probabilities influenced by the current weather.
- The UI displays the current weather condition to the player.
