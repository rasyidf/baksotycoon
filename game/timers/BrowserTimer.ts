import { ITimer } from "../ITimer";

/**
 * Implementation of ITimer that wraps browser's native timing functions
 */
export class BrowserTimer implements ITimer {
  setInterval(callback: () => void, delay: number): number {
    return window.setInterval(callback, delay);
  }

  clearInterval(id: number): void {
    window.clearInterval(id);
  }

  now(): number {
    return Date.now();
  }

  setTimeout(callback: () => void, delay: number): number {
    return window.setTimeout(callback, delay);
  }

  clearTimeout(id: number): void {
    window.clearTimeout(id);
  }

  requestAnimationFrame(callback: () => void): number {
    return window.requestAnimationFrame(callback);
  }

  cancelAnimationFrame(id: number): void {
    window.cancelAnimationFrame(id);
  }
}