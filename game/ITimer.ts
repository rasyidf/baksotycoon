/**
 * Interface for timer implementations.
 * Allows decoupling game logic from browser's timing mechanisms
 * to facilitate testing and flexibility.
 */
export interface ITimer {
  /**
   * Sets up a function to be called at specified intervals
   * @param callback Function to be executed repeatedly
   * @param delay Time in milliseconds between executions
   * @returns Timer ID that can be used to clear the interval
   */
  setInterval(callback: () => void, delay: number): string | number;
  
  /**
   * Clears a timer set with the setInterval method
   * @param id The timer ID returned from setInterval
   */
  clearInterval(id: string | number): void;
  
  /**
   * Returns current timestamp (for animation or time-based calculations)
   * @returns Current timestamp in milliseconds
   */
  now(): number;
  
  /**
   * Schedules a function to be called after a delay
   * @param callback Function to be executed
   * @param delay Time in milliseconds before execution
   * @returns Timer ID that can be used to clear the timeout
   */
  setTimeout(callback: () => void, delay: number): string | number;
  
  /**
   * Clears a timeout set with setTimeout
   * @param id The timer ID returned from setTimeout
   */
  clearTimeout(id: string | number): void;
  
  /**
   * Schedules a function to be called on the next animation frame
   * @param callback Function to be executed
   * @returns Request ID that can be used to cancel the animation frame
   */
  requestAnimationFrame(callback: () => void): number;
  
  /**
   * Cancels an animation frame request
   * @param id The request ID returned from requestAnimationFrame
   */
  cancelAnimationFrame(id: number): void;
}