# Achievement Manager (`AchievementManager.ts`)

Manages game achievements, tracks progress, and handles rewards.

## Overview

The `AchievementManager` is responsible for:
- Defining all available achievements in the game.
- Initializing and tracking the player's progress towards each achievement.
- Checking achievement conditions against the current game state.
- Awarding players when achievements are unlocked or leveled up.
- Emitting events related to achievement progress and rewards.

## Key Concepts

- **Achievement:** Represents a specific goal the player can accomplish. Defined by an `Achievement` interface, including ID, name, description, difficulty, category, thresholds, levels, conditions, and rewards.
- **AchievementDifficulty:** Enum (`EASY`, `MEDIUM`, `HARD`, `EXPERT`).
- **AchievementCategory:** Enum (`SALES`, `CUSTOMERS`, `QUALITY`, `FINANCE`, `STAFF`, `FRANCHISE`, `SPECIAL`).
- **AchievementProgress:** Interface describing the player's current status for an achievement (value, level, percentage).

## Core Methods

- **`initializeAchievementState(state: GameState): GameState`**: Sets up the `achievements` object in the game state if it doesn't exist, defining all available achievements.
- **`checkAchievements(state: GameState): GameState`**: Iterates through all defined achievements, checks their conditions against the current game state, updates the player's progress in the state, unlocks achievements, grants rewards, and emits events (`achievement:unlocked`, `achievement:leveled`, `achievement:reward`). This should typically be called periodically (e.g., end of day).
- **`getAllAchievements(): Achievement[]`**: Returns an array of all defined achievement configurations.
- **`getAchievement(id: string): Achievement | undefined`**: Retrieves a specific achievement configuration by its ID.
- **`getAchievementsByCategory(category: AchievementCategory): Achievement[]`**: Filters achievements by category.
- **`getAchievementProgress(state: GameState, achievementId: string): AchievementProgress | null`**: Calculates and returns the current progress details for a specific achievement based on the game state.

## Event Handling

- Connects to the main `EventEmitter` via `setEventBus`.
- Emits:
    - `achievement:unlocked`: When an achievement is first unlocked.
    - `achievement:leveled`: When an achievement reaches a new level.
    - `achievement:reward`: When a reward is granted for reaching an achievement level.

## Integration

- Typically instantiated within the `GameContainer` or `GameEngine`.
- Requires access to the `GameState` to check conditions.
- Interacts with the main event bus.
