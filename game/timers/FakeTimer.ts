import { ITimer } from "../ITimer";

type TimerCallback = () => void;

interface TimerEntry {
  callback: TimerCallback;
  delay: number;
  remaining: number;
  isInterval: boolean;
  lastExecuted: number;
}

/**
 * A fake timer implementation for testing game logic
 * Allows advancing time manually to control when events fire
 */
export class FakeTimer implements ITimer {
  private currentTime = 0;
  private timers = new Map<number, TimerEntry>();
  private animationFrames = new Map<number, TimerCallback>();
  private nextId = 1;
  private nextAnimationFrameId = 1;

  setInterval(callback: () => void, delay: number): number {
    const id = this.nextId++;
    this.timers.set(id, {
      callback,
      delay,
      remaining: delay,
      isInterval: true,
      lastExecuted: this.currentTime
    });
    return id;
  }

  clearInterval(id: number): void {
    this.timers.delete(+id);
  }

  setTimeout(callback: () => void, delay: number): number {
    const id = this.nextId++;
    this.timers.set(id, {
      callback,
      delay,
      remaining: delay,
      isInterval: false,
      lastExecuted: this.currentTime
    });
    return id;
  }

  clearTimeout(id: number): void {
    this.timers.delete(+id);
  }

  now(): number {
    return this.currentTime;
  }

  requestAnimationFrame(callback: () => void): number {
    const id = this.nextAnimationFrameId++;
    this.animationFrames.set(id, callback);
    return id;
  }

  cancelAnimationFrame(id: number): void {
    this.animationFrames.delete(id);
  }

  /**
   * Advances time by the specified amount of milliseconds
   * and triggers any timers that should fire during that period
   * @param ms Number of milliseconds to advance
   */
  advance(ms: number): void {
    const targetTime = this.currentTime + ms;
    this.currentTime = targetTime;
    
    // Process timeouts/intervals that should fire
    for (const [id, timer] of this.timers.entries()) {
      timer.remaining -= ms;
      
      // Time to execute?
      if (timer.remaining <= 0) {
        // Execute callback
        timer.callback();
        
        if (timer.isInterval) {
          // Reset interval timer
          timer.remaining = timer.delay;
          timer.lastExecuted = this.currentTime;
        } else {
          // Remove one-time timeout
          this.timers.delete(id);
        }
      }
    }
  }

  /**
   * Processes all pending animation frame callbacks
   */
  executeAnimationFrames(): void {
    // Copy the callbacks to avoid issues if callbacks register new frames
    const callbacks = [...this.animationFrames.values()];
    this.animationFrames.clear();
    
    // Execute all animation frame callbacks
    for (const callback of callbacks) {
      callback();
    }
  }

  /**
   * Resets the fake timer to its initial state
   */
  reset(): void {
    this.currentTime = 0;
    this.timers.clear();
    this.animationFrames.clear();
    this.nextId = 1;
    this.nextAnimationFrameId = 1;
  }
}