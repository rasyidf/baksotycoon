# Time Manager (`TimeManager.ts`)

Manages the in-game clock, day progression, and time-based events.

*Note: The actual code for `TimeManager.ts` was not provided in the context. This documentation is based on its likely responsibilities within a simulation game.*

## Overview

The `TimeManager` is responsible for:
- Tracking the current in-game time (hour, minute) and day.
- Advancing time based on the game loop or specific actions.
- Managing the game speed (pause, normal, fast forward).
- Triggering events at specific times or intervals (e.g., opening time, closing time, start of day, end of day).
- Providing the current time information to other game systems.

## Key Concepts

- **Game Time:** The simulated time within the game world, typically progressing faster than real-time.
- **Game Day:** The current day number in the simulation.
- **Time Scale:** A multiplier affecting how fast game time progresses relative to real time (e.g., 1x, 2x, 10x).
- **Day/Night Cycle:** The progression from morning to evening, potentially affecting customer traffic, staff availability, or events.

## Core Methods (Speculative)

- **`constructor(eventBus: EventEmitter<GameEvents>, timer: ITimer)`**: Initializes with the event bus and a timer implementation (`ITimer` for handling real-time ticks).
- **`initializeTimeState(state: GameState): GameState`**: Sets up initial time values (e.g., Day 1, 8:00 AM) in the game state.
- **`update(deltaTime: number)`**: Called repeatedly by the main game loop. Advances the internal game time based on `deltaTime` (real time elapsed since last update) and the current time scale. Checks for and triggers time-based events (e.g., hour change, day end).
- **`startGameTime()`**: Starts the progression of game time.
- **`pauseGameTime()`**: Pauses the progression of game time. Emits `state:pause(true)`.
- **`resumeGameTime()`**: Resumes the progression of game time. Emits `state:pause(false)`.
- **`setTimeScale(scale: number)`**: Sets the speed at which game time progresses.
- **`getCurrentTime(): { day: number, hour: number, minute: number }`**: Returns the current game time.
- **`isPaused(): boolean`**: Returns true if the game time is currently paused.
- **`advanceToNextDay(state: GameState): GameState`**: Manually advances the game to the start of the next day, performing end-of-day and start-of-day logic. Emits `state:day:end` and `state:day:start`. Returns updated state.

## Event Handling

- Requires the main `EventEmitter` (`eventBus`).
- Emits:
    - `state:pause`: When the game is paused or resumed. Payload is `boolean` (true for paused).
    - `state:day:start`: At the beginning of each new game day. Payload is the `GameState`.
    - `state:day:end`: At the end of each game day. Payload is the `GameState`.
    - `state:day:progress`: Periodically during the day to indicate progress (e.g., percentage through the workday). Payload is `number` (0-1).
    - `time:hour:change`: (Potentially) When the game hour changes.
    - `time:minute:change`: (Potentially) When the game minute changes.

## Integration

- A core component driven by the main `GameEngine` loop via its `update` method.
- Uses an `ITimer` (like `BrowserTimer` or `FakeTimer`) to get real-time ticks (`deltaTime`).
- Modifies the `GameState` (current day, hour, minute).
- Other managers (`GameManager`, `CustomerManager`, `EventManager`, `StaffManager`) rely on time progression and events like `state:day:start` and `state:day:end` to trigger daily logic (generating customers, processing staff wages, checking events, clearing queues).
- The UI uses time information to display the clock and potentially day progress, and controls for pause/speed.
