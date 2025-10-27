import type { Customer } from "../types";
import { v4 as uuidv4 } from "uuid";
import { normalizeScale, clamp } from "../../utils";
import { EventEmitter } from "../events/EventEmitter";
import { generateRandomName } from "../generators/NameGenerator";


// Customer queue state interface
interface QueuedCustomer {
  customer: Customer;
  waitingSince: number;
  currentPatience: number;
  initialPatience: number;
}

export interface CustomerEvents {
  "customer:patience:change": { customerId: string, currentPatience: number, maxPatience: number; };
  "customer:abandon": Customer;
}

export default class CustomerManager {
  // Track customers in the queue
  private customerQueue: QueuedCustomer[] = [];
  // Event emitter for customer-related events
  public events: EventEmitter<CustomerEvents> = new EventEmitter<CustomerEvents>();

  // Base patience decay rate per second (will be modified by factors)
  private basePatienceDecayRate = 0.05;
  // Base wait time in milliseconds
  private baseWaitTime = 5000;

  generateCustomer(): Customer {
    const id = uuidv4();
    const name = generateRandomName();

    // Customer preferences (1-5 scale)
    const pricePreference = 1 + Math.random() * 4; // 1 = very price sensitive, 5 = not price sensitive
    const qualityPreference = 1 + Math.random() * 4; // 1 = doesn't care about quality, 5 = very quality focused
    const patience = 1 + Math.random() * 4; // 1 = impatient, 5 = very patient

    return {
      id,
      name,
      pricePreference,
      qualityPreference,
      patience,
      willBuy: (price: number, quality: number) => {
        // Normalize price to a 1-5 scale
        const normalizedPrice = normalizeScale(price, 5000, 30000);

        // Calculate purchase probability based on preferences
        const priceFactor = (6 - pricePreference) * normalizedPrice;
        const qualityFactor = qualityPreference * quality;

        // Higher number = more likely to buy
        const buyScore = (priceFactor + qualityFactor) / 2;

        // Random factor for some unpredictability
        const randomFactor = Math.random() * 2;

        return buyScore + randomFactor > 5;
      },
      generateFeedback: (price: number, quality: number) => {
        // Normalize price to a 1-5 scale
        const normalizedPrice = normalizeScale(price, 5000, 30000);

        // Determine if the customer is happy with the price
        const isPriceGood = normalizedPrice <= pricePreference;

        // Determine if the customer is happy with the quality
        const isQualityGood = quality >= qualityPreference;

        // Generate appropriate feedback
        if (isQualityGood && isPriceGood) {
          return `${name}: "This bakso is delicious and worth every rupiah!"`;
        } else if (isQualityGood && !isPriceGood) {
          return `${name}: "The bakso is good, but a bit expensive."`;
        } else if (!isQualityGood && isPriceGood) {
          return `${name}: "The price is fair, but the bakso could be better."`;
        } else {
          return `${name}: "Not worth the price. I'll try somewhere else next time."`;
        }
      },
    };
  }

  /**
   * Add a customer to the queue
   * @param customer The customer to add to the queue
   * @param currentTime Current timestamp for tracking waiting time
   * @returns The updated queue length
   */
  addToQueue(customer: Customer, currentTime: number): number {
    // Store initial patience for percentage calculations
    const initialPatience = customer.patience * 20; // Scale to give more seconds (1-5 becomes 20-100)

    this.customerQueue.push({
      customer,
      waitingSince: currentTime,
      currentPatience: initialPatience,
      initialPatience
    });

    return this.customerQueue.length;
  }

  /**
   * Get the first customer in the queue
   * @returns The first customer in the queue, or undefined if queue is empty
   */
  getNextCustomer(): Customer | undefined {
    if (this.customerQueue.length === 0) return undefined;

    const { customer } = this.customerQueue.shift()!;
    return customer;
  }

  /**
   * Update the patience of customers in the queue based on elapsed time
   * @param currentTime Current timestamp to calculate waiting time
   * @param reputation Shop reputation (1-5 scale) - affects patience decay
   * @param queueLength Current queue length - affects patience decay rate
   * @returns Array of customers who abandoned the queue due to impatience
   */
  updateQueuePatience(currentTime: number, reputation: number, queueLength: number): Customer[] {
    const abandonedCustomers: Customer[] = [];

    // Calculate modifiers for patience decay
    const reputationMultiplier = Math.max(0.5, 1 - (reputation - 3) / 5); // Higher reputation = slower decay
    const queueLengthMultiplier = 1 + (queueLength / 10); // Longer queue = faster decay

    // Process each customer in queue
    this.customerQueue = this.customerQueue.filter(queuedCustomer => {
      // Calculate how long they've been waiting
      const waitTime = currentTime - queuedCustomer.waitingSince;

      // Calculate patience decay based on waiting time and modifiers
      const waitTimeFactor = waitTime / this.baseWaitTime;
      const patienceDecay = this.basePatienceDecayRate * waitTimeFactor * reputationMultiplier * queueLengthMultiplier;

      // Update customer patience
      queuedCustomer.currentPatience -= patienceDecay;

      // Emit event for UI to update patience bar
      this.events.emit("customer:patience:change", {
        customerId: queuedCustomer.customer.id,
        currentPatience: queuedCustomer.currentPatience,
        maxPatience: queuedCustomer.initialPatience
      });

      // Check if customer is still patient enough to wait
      if (queuedCustomer.currentPatience <= 0) {
        // Customer abandons the queue
        abandonedCustomers.push(queuedCustomer.customer);
        this.events.emit("customer:abandon", queuedCustomer.customer);
        return false; // Remove from queue
      }

      return true; // Keep in queue
    });

    return abandonedCustomers;
  }

  /**
   * Get the current queue length
   * @returns Number of customers in the queue
   */
  getQueueLength(): number {
    return this.customerQueue.length;
  }

  /**
   * Get all customers currently in the queue
   * @returns Array of customers in the queue
   */
  getQueuedCustomers(): QueuedCustomer[] {
    return [...this.customerQueue];
  }

  /**
   * Clear the customer queue (e.g., at end of day)
   */
  clearQueue(): void {
    this.customerQueue = [];
  }
}
