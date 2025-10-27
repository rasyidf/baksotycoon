import type { Customer } from "../types"
import type { ITimer } from "../ITimer"

/**
 * Interface for customer visual representation
 * Separates game logic state from visual representation
 */
export interface CustomerVisual {
  id: string
  name: string
  x: number
  y: number
  showSpeechBubble: boolean
  willBuy: boolean
  color: number
  spriteIndex: number
  // Add patience visualization properties
  patienceLevel?: number // Between 0-1 for patience percentage
  inQueue?: boolean // Whether the customer is in queue
}

/**
 * GameRenderer interface for rendering game state
 * Decouples visual representation and animations from core game logic
 */
export interface IGameRenderer {
  /**
   * Initialize the renderer
   */
  init(): void;

  /**
   * Clean up any resources when renderer is no longer needed
   */
  destroy(): void;

  /**
   * Start rendering a new day
   */
  startDay(): void;

  /**
   * End the current day and reset visuals
   */
  endDay(): void;

  /**
   * Update the time progression of the day
   * @param progress Number between 0 and 1 representing day progress
   */
  updateDayProgress(progress: number): void;

  /**
   * Add a customer to the scene and animate their arrival
   * @param customer Customer data
   * @param price Current price of bakso
   * @param quality Current quality of bakso
   * @returns CustomerVisual representation for tracking
   */
  addCustomer(customer: Customer, price: number, quality: number): CustomerVisual;

  /**
   * Get the current list of visible customers
   * @returns Array of customer visuals currently shown
   */
  getVisibleCustomers(): CustomerVisual[];

  /**
   * Update the customers being displayed
   * @param customers Array of customer visuals to render
   */
  updateCustomers(customers: CustomerVisual[]): void;

  /**
   * Attach a callback to be notified when customers change visually
   * @param callback Function to call when customer visuals change
   */
  onCustomersChange(callback: (customers: CustomerVisual[]) => void): void;
  
  /**
   * Remove a customer from the scene (e.g., when they abandon the queue)
   * @param customerId The ID of the customer to remove
   */
  removeCustomer(customerId: string): void;
  
  /**
   * Mark a customer as being served from the queue
   * @param customerId The ID of the customer being served
   * @param willBuy Whether the customer decides to buy
   */
  serveCustomer(customerId: string, willBuy: boolean): void;
  
  /**
   * Update the patience level visualization for a customer
   * @param customerId The ID of the customer
   * @param patienceLevel Value between 0-1 representing patience level
   */
  updateCustomerPatience(customerId: string, patienceLevel: number): void;
}