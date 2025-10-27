import type { Customer } from "../types";
import { ITimer } from "../ITimer";
import { CustomerVisual, IGameRenderer } from "./IGameRenderer";

// Queue positions for customers - positioned to align with road layer
const QUEUE_POSITIONS = [
  { x: 400, y: 350 }, // First in line (closest to stall)
  { x: 450, y: 350 },
  { x: 500, y: 350 },
  { x: 550, y: 350 },
  { x: 600, y: 350 }, // Last in line
];

export class CanvasRenderer implements IGameRenderer {
  private timer: ITimer;
  private customers: CustomerVisual[] = [];
  private customersChangeCallbacks: ((customers: CustomerVisual[]) => void)[] = [];
  private queuedCustomerIds: string[] = []; // Track customers in the queue

  constructor(timer: ITimer) {
    this.timer = timer;
  }

  init(): void {
    // Initialization if needed
  }

  destroy(): void {
    // Clean up any animations or resources
    this.customers = [];
    this.queuedCustomerIds = [];
  }

  startDay(): void {
    // Clear existing customers
    this.customers = [];
    this.queuedCustomerIds = [];
    this.notifyCustomersChange();
  }

  endDay(): void {
    // Clear customers when day ends
    this.customers = [];
    this.queuedCustomerIds = [];
    this.notifyCustomersChange();
  }

  updateDayProgress(progress: number): void {
    // Nothing to do here, the UI component will handle this directly
  }

  addCustomer(customer: Customer, price: number, quality: number): CustomerVisual {
    // Determine if the customer will buy based on their preferences
    const willBuy = customer.willBuy(price, quality);

    // Start position - now always coming from the right side
    const startX = 800;
    
    // Create visual representation of customer
    const customerVisual: CustomerVisual = {
      ...customer,
      x: startX,
      y: 350, // Align with road layer
      showSpeechBubble: false,
      willBuy,
      color: Math.floor(Math.random() * 0xffffff), // Random color
      spriteIndex: Math.floor(Math.random() * 3), // Random sprite (0, 1, or 2)
      patienceLevel: 1, // Start with full patience
      inQueue: true, // Mark as in queue
    };

    this.customers.push(customerVisual);
    this.queuedCustomerIds.push(customer.id);
    this.updateQueuePositions();
    this.notifyCustomersChange();

    return customerVisual;
  }

  /**
   * Update positions of all customers in the queue
   * Places them in a line based on their queue position
   */
  private updateQueuePositions(): void {
    // Position customers in queue
    for (let i = 0; i < this.queuedCustomerIds.length; i++) {
      const customerId = this.queuedCustomerIds[i];
      const customerIndex = this.customers.findIndex(c => c.id === customerId);
      
      if (customerIndex !== -1) {
        // If customer is beyond the queue positions array, place them off-screen
        const targetPosition = i < QUEUE_POSITIONS.length 
          ? QUEUE_POSITIONS[i] 
          : { x: 800 + (i - QUEUE_POSITIONS.length) * 50, y: 350 };
          
        // Animate to the queue position
        this.animateCustomerToPosition(
          customerId,
          targetPosition.x,
          targetPosition.y,
          1500 // Animation duration
        );
      }
    }
  }
  
  /**
   * Animate a customer to a specific position
   */
  private animateCustomerToPosition(customerId: string, targetX: number, targetY: number, duration: number): void {
    const customerIndex = this.customers.findIndex(c => c.id === customerId);
    if (customerIndex === -1) return;
    
    const customer = this.customers[customerIndex];
    const startX = customer.x;
    const startY = customer.y;
    const startTime = this.timer.now();
    
    const animate = () => {
      const elapsed = this.timer.now() - startTime;
      const progress = Math.min(1, elapsed / duration);
      
      // Find the customer again in case the array has changed
      const updatedIndex = this.customers.findIndex(c => c.id === customerId);
      if (updatedIndex === -1) return;
      
      // Update position
      this.customers[updatedIndex].x = startX + (targetX - startX) * progress;
      this.customers[updatedIndex].y = startY + (targetY - startY) * progress;
      
      // Notify change
      this.notifyCustomersChange();
      
      if (progress < 1) {
        this.timer.requestAnimationFrame(animate);
      }
    };
    
    this.timer.requestAnimationFrame(animate);
  }

  /**
   * Remove a customer from the scene
   */
  removeCustomer(customerId: string): void {
    // Find customer
    const customerIndex = this.customers.findIndex(c => c.id === customerId);
    if (customerIndex === -1) return;
    
    const customer = this.customers[customerIndex];
    
    // Remove from queue if present
    const queueIndex = this.queuedCustomerIds.indexOf(customerId);
    if (queueIndex !== -1) {
      this.queuedCustomerIds.splice(queueIndex, 1);
    }
    
    // Animate customer leaving
    const leaveStartTime = this.timer.now();
    const leaveDuration = 1500;
    const startX = customer.x;
    
    const leaveAnimation = () => {
      const leaveElapsed = this.timer.now() - leaveStartTime;
      const leaveProgress = Math.min(1, leaveElapsed / leaveDuration);
      
      // Find customer again in case array changed
      const updatedIndex = this.customers.findIndex(c => c.id === customerId);
      if (updatedIndex === -1) return;
      
      // Update position - customers always leave to the left
      this.customers[updatedIndex].x = startX + (-100 - startX) * leaveProgress;
      
      // Notify change
      this.notifyCustomersChange();
      
      if (leaveProgress < 1) {
        this.timer.requestAnimationFrame(leaveAnimation);
      } else {
        // Remove customer
        this.customers = this.customers.filter(c => c.id !== customerId);
        this.notifyCustomersChange();
        
        // Update queue positions
        this.updateQueuePositions();
      }
    };
    
    this.timer.requestAnimationFrame(leaveAnimation);
  }
  
  /**
   * Mark a customer as being served
   */
  serveCustomer(customerId: string, willBuy: boolean): void {
    // Find customer
    const customerIndex = this.customers.findIndex(c => c.id === customerId);
    if (customerIndex === -1) return;
    
    // Remove from queue
    const queueIndex = this.queuedCustomerIds.indexOf(customerId);
    if (queueIndex !== -1) {
      this.queuedCustomerIds.splice(queueIndex, 1);
    }
    
    // Update customer state
    this.customers[customerIndex].inQueue = false;
    
    // Move to stall position
    this.animateCustomerToPosition(customerId, 300, 350, 1000);
    
    // If they buy, show speech bubble
    if (willBuy) {
      this.timer.setTimeout(() => {
        const index = this.customers.findIndex(c => c.id === customerId);
        if (index !== -1) {
          this.customers[index].showSpeechBubble = true;
          this.notifyCustomersChange();
        }
      }, 1200);
    }
    
    // Wait, then leave
    const waitDuration = willBuy ? 2500 : 1000;
    this.timer.setTimeout(() => {
      const index = this.customers.findIndex(c => c.id === customerId);
      if (index === -1) return;
      
      // Hide speech bubble if showing
      if (this.customers[index].showSpeechBubble) {
        this.customers[index].showSpeechBubble = false;
        this.notifyCustomersChange();
      }
      
      // Animate leaving
      const leaveStartTime = this.timer.now();
      const leaveDuration = 1500;
      
      const leaveAnimation = () => {
        const leaveElapsed = this.timer.now() - leaveStartTime;
        const leaveProgress = Math.min(1, leaveElapsed / leaveDuration);
        
        // Find customer again
        const updatedIndex = this.customers.findIndex(c => c.id === customerId);
        if (updatedIndex === -1) return;
        
        // Update position - leave to the left
        this.customers[updatedIndex].x = 300 + (-100 - 300) * leaveProgress;
        
        // Notify change
        this.notifyCustomersChange();
        
        if (leaveProgress < 1) {
          this.timer.requestAnimationFrame(leaveAnimation);
        } else {
          // Remove customer
          this.customers = this.customers.filter(c => c.id !== customerId);
          this.notifyCustomersChange();
        }
      };
      
      this.timer.requestAnimationFrame(leaveAnimation);
      
      // Update queue positions for remaining customers
      this.updateQueuePositions();
    }, waitDuration);
  }
  
  /**
   * Update patience visualization for a customer
   */
  updateCustomerPatience(customerId: string, patienceLevel: number): void {
    // Find customer
    const customerIndex = this.customers.findIndex(c => c.id === customerId);
    if (customerIndex === -1) return;
    
    // Update patience level
    this.customers[customerIndex].patienceLevel = patienceLevel;
    this.notifyCustomersChange();
  }

  getVisibleCustomers(): CustomerVisual[] {
    return [...this.customers];
  }

  updateCustomers(customers: CustomerVisual[]): void {
    this.customers = [...customers];
    this.notifyCustomersChange();
  }

  onCustomersChange(callback: (customers: CustomerVisual[]) => void): void {
    this.customersChangeCallbacks.push(callback);
  }

  private notifyCustomersChange(): void {
    for (const callback of this.customersChangeCallbacks) {
      callback([...this.customers]);
    }
  }
}