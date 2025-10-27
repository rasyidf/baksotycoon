# Staff Manager (`StaffManager.ts`)

Manages employees, including hiring, firing, skills, and assignments.

*Note: The actual code for `StaffManager.ts` was not provided in the context. This documentation is based on its likely responsibilities within the game structure and interactions seen in other managers (like `AchievementManager`).*

## Overview

The `StaffManager` is responsible for:
- Managing the roster of employees working for the player.
- Handling the hiring process (finding candidates, interviewing, hiring).
- Assigning staff members to specific roles or shifts.
- Tracking employee skills, stats (e.g., speed, cooking quality, service), and potentially morale or energy.
- Managing employee wages and potentially training or promotions.
- Handling firing or resignation of employees.
- Calculating the impact of staff skills on game mechanics (e.g., recipe quality, service speed).

## Key Concepts

- **Employee:** (Assumed type, likely from `../types`) Represents a staff member. Properties might include `id`, `name`, `role` (e.g., Cook, Cashier, Cleaner), `skills` (e.g., cooking, speed, service), `wage`, `stamina`, `morale`, `currentAssignment`.
- **Staff Roster:** The collection of all hired employees, likely stored within the `GameState`.
- **Job Market:** A pool of potential candidates available for hire.

## Core Methods (Speculative)

- **`setEventBus(eventBus: EventEmitter<GameEvents>): void`**: Connects the manager to the main game event bus.
- **`initializeStaffState(state: GameState): GameState`**: Sets up the initial staff structure (e.g., an empty employee list) within the game state.
- **`hireEmployee(candidateId: string, state: GameState): GameState`**: Hires a candidate from the job market, adds them to the staff roster, and potentially deducts a hiring fee or first wage payment. Emits `staff:hired`. Returns the updated state.
- **`fireEmployee(employeeId: string, state: GameState): GameState`**: Removes an employee from the staff roster. May involve severance pay. Emits `staff:fired`. Returns the updated state.
- **`assignEmployee(employeeId: string, assignment: any, state: GameState): GameState`**: Assigns an employee to a specific task, shift, or workstation.
- **`getAvailableCandidates(): Candidate[]`**: Returns a list of potential employees available for hire from the job market.
- **`getEmployee(employeeId: string): Employee | undefined`**: Retrieves the data for a specific employee.
- **`getAllEmployees(state: GameState): Employee[]`**: Returns a list of all currently hired employees.
- **`calculateStaffEffectOnQuality(state: GameState): number`**: Calculates a bonus or multiplier to recipe quality based on the skills of assigned cooks.
- **`calculateStaffEffectOnSpeed(state: GameState): number`**: Calculates a bonus or multiplier to service speed based on the skills of assigned cashiers/servers.
- **`processDailyStaff(state: GameState): GameState`**: Handles daily staff updates like paying wages, stamina recovery/drain, skill improvements (if applicable), and potential random events related to staff (e.g., quitting, asking for a raise). Deducts wages from `state.money`.

## Event Handling

- Connects to the main `EventEmitter` via `setEventBus`.
- Emits:
    - `staff:hired`: When a new employee is hired.
    - `staff:fired`: When an employee is fired or leaves.
    - `staff:assigned`: When an employee's assignment changes.
    - `staff:skill:improved`: When an employee's skill increases.
    - `staff:wage:paid`: When daily/weekly wages are paid.

## Integration

- Modifies the `GameState` (staff roster, money).
- Its calculations (e.g., `calculateStaffEffectOnQuality`) are likely used by `GameManager` or other systems to modify core game mechanics.
- Interacts with the UI for hiring, firing, and assigning staff.
- Needs to be updated daily (`processDailyStaff`) for wage payments and other time-based changes.
- Achievement conditions (`AchievementManager`) may check the number of hired staff.
