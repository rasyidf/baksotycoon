import type { GameEvent, GameState } from "../types";
import { EventEmitter } from "../events/EventEmitter";
import type { GameEvents } from "../events/GameEvents";
import { defaultGameEvents } from "../constants";


export default class EventManager {
  private events: GameEvent[] = defaultGameEvents;

  // Store reference to event bus
  private eventBus: EventEmitter<GameEvents> | null = null;

  // Set the event bus when connecting to the game engine
  setEventBus(eventBus: EventEmitter<GameEvents>): void {
    this.eventBus = eventBus;
  }

  getRandomEvent(): GameEvent | null {
    // 10% chance of an event occurring each day
    if (Math.random() < 0.1) {
      const randomIndex = Math.floor(Math.random() * this.events.length);
      return this.events[randomIndex];
    }

    return null;
  }

  applyEvent(event: GameEvent, state: GameState): GameState {
    const newState = event.effect(state);

    // Emit event occurred notification
    if (this.eventBus) {
      this.eventBus.emit("event:occurred", {
        type: event.type,
        message: event.message
      });
    }

    return newState;
  }

  // Process events at the end of each day
  processDailyEvents(state: GameState): GameState {
    const event = this.getRandomEvent();
    if (event) {
      // Apply the event
      const newState = this.applyEvent(event, state);

      // Add event message to feedback
      newState.customerFeedback = [
        event.message,
        ...newState.customerFeedback
      ].slice(0, 5);

      return newState;
    }

    return state;
  }
}
