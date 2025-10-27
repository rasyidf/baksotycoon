# Customer Manager (`CustomerManager.ts`)

Handles customer generation, queue management, and patience simulation.

## Overview

The `CustomerManager` is responsible for:
- Generating new customers with unique characteristics and preferences.
- Managing the queue of customers waiting to be served.
- Simulating customer patience and handling customers who leave due to waiting too long.
- Providing methods to interact with the customer queue (add, get next, check length).
- Emitting events related to customer patience changes and abandonment.

## Key Concepts

- **Customer:** Represents an individual customer with properties like `id`, `name`, `pricePreference`, `qualityPreference`, and `patience`. Includes methods `willBuy` (determines purchase likelihood) and `generateFeedback`.
- **QueuedCustomer:** An internal interface holding a `Customer` object along with their queue status (`waitingSince`, `currentPatience`, `initialPatience`).
- **Patience:** Customers have a patience level that decreases over time while waiting in the queue. The decay rate is influenced by shop reputation and queue length. If patience drops to zero, the customer abandons the queue.

## Core Methods

- **`generateCustomer(): Customer`**: Creates a new `Customer` object with randomized preferences and patience.
- **`addToQueue(customer: Customer, currentTime: number): number`**: Adds a generated customer to the waiting queue, recording the time they entered. Returns the new queue length.
- **`getNextCustomer(): Customer | undefined`**: Removes and returns the customer at the front of the queue. Returns `undefined` if the queue is empty.
- **`updateQueuePatience(currentTime: number, reputation: number, queueLength: number): Customer[]`**: Updates the patience level of all customers currently in the queue based on the elapsed time, shop reputation, and current queue length. Returns an array of customers who abandoned the queue during this update. This should be called periodically (e.g., every game tick or second).
- **`getQueueLength(): number`**: Returns the number of customers currently in the queue.
- **`getQueuedCustomers(): QueuedCustomer[]`**: Returns an array of all customers currently in the queue with their status.
- **`clearQueue(): void`**: Empties the customer queue (e.g., at the end of the day).

## Event Handling

- Uses its own `EventEmitter<CustomerEvents>` instance (`events`).
- Emits:
    - `customer:patience:change`: When a queued customer's patience level changes. Includes `customerId`, `currentPatience`, and `maxPatience`.
    - `customer:abandon`: When a customer leaves the queue due to zero patience. Includes the `Customer` object.
- These internal events are often relayed to the main game event bus by the `GameContainer` or `GameEngine`.

## Integration

- Used by `GameManager` to generate customers and process the queue.
- Requires time updates (`currentTime`) and game state information (`reputation`, `queueLength`) for patience calculations.
- Its events are typically monitored by the UI to display the customer queue and patience bars.
