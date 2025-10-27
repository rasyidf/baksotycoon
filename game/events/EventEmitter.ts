/**
 * Type definitions for the event system
 */
export type EventHandler<T = any> = (data: T) => void;
export type EventMap = Record<string, any>;

/**
 * A simple event emitter that allows components to subscribe to and emit events
 */
export class EventEmitter<Events extends EventMap = EventMap> {
  private listeners: Map<keyof Events, Array<EventHandler<any>>> = new Map();
  
  /**
   * Register a listener for a specific event
   * @param event The event name to listen for
   * @param handler The function to call when the event occurs
   * @returns A function to remove this specific listener
   */
  on<E extends keyof Events>(event: E, handler: EventHandler<Events[E]>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    
    const eventListeners = this.listeners.get(event)!;
    eventListeners.push(handler);
    
    return () => this.off(event, handler);
  }
  
  /**
   * Register a one-time listener for an event
   * @param event The event name to listen for
   * @param handler The function to call when the event occurs
   * @returns A function to remove this specific listener
   */
  once<E extends keyof Events>(event: E, handler: EventHandler<Events[E]>): () => void {
    const onceHandler: EventHandler<Events[E]> = (data) => {
      this.off(event, onceHandler);
      handler(data);
    };
    
    return this.on(event, onceHandler);
  }
  
  /**
   * Remove a specific event listener
   * @param event The event name
   * @param handler The handler function to remove
   */
  off<E extends keyof Events>(event: E, handler: EventHandler<Events[E]>): void {
    if (!this.listeners.has(event)) {
      return;
    }
    
    const eventListeners = this.listeners.get(event)!;
    const index = eventListeners.indexOf(handler);
    
    if (index !== -1) {
      eventListeners.splice(index, 1);
      
      if (eventListeners.length === 0) {
        this.listeners.delete(event);
      }
    }
  }
  
  /**
   * Remove all listeners for an event
   * @param event The event to clear listeners for
   */
  clearListeners<E extends keyof Events>(event: E): void {
    this.listeners.delete(event);
  }
  
  /**
   * Clear all events and listeners
   */
  clearAll(): void {
    this.listeners.clear();
  }
  
  /**
   * Emit an event with data
   * @param event The event to emit
   * @param data The data to pass to handlers
   */
  emit<E extends keyof Events>(event: E, data: Events[E]): void {
    if (!this.listeners.has(event)) {
      return;
    }
    
    const eventListeners = this.listeners.get(event)!.slice();
    for (const handler of eventListeners) {
      try {
        handler(data);
      } catch (err) {
        console.error(`Error in event handler for ${String(event)}:`, err);
      }
    }
  }
  
  /**
   * Check if an event has any listeners
   * @param event The event to check
   * @returns True if the event has listeners
   */
  hasListeners<E extends keyof Events>(event: E): boolean {
    return this.listeners.has(event) && this.listeners.get(event)!.length > 0;
  }
  
  /**
   * Get the number of listeners for an event
   * @param event The event to check
   * @returns Number of listeners
   */
  listenerCount<E extends keyof Events>(event: E): number {
    return this.listeners.has(event) ? this.listeners.get(event)!.length : 0;
  }
}