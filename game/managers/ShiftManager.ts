import { EventEmitter } from "../events/EventEmitter";
import type { GameEvents } from "../events/GameEvents";
import type { GameState, Customer } from "../types";
import CustomerManager from "./CustomerManager";
import { IndonesianNameGenerator } from "../generators/IndonesianNameGenerator";

/**
 * ShiftType enum defines the different shifts available in the game
 */
export enum ShiftType {
  Morning = "morning",
  Evening = "evening",
  Night = "night"
}

/**
 * Demographic characteristics for different customer types during shifts
 */
interface ShiftDemographics {
  customerTypes: {
    name: string;
    frequencyWeight: number;
    priceThreshold: number;
    patienceModifier: number;
    menuPreferences: string[];
  }[];
  totalCustomerModifier: number; // Multiplier for base customer count
  rushHourChance: number; // Chance of a "rush hour" during this shift
}

/**
 * Class to manage time-of-day shifts and their unique characteristics
 */
export default class ShiftManager {
  private eventBus: EventEmitter<GameEvents> | null = null;
  private customerManager: CustomerManager | null = null;
  private nameGenerator: IndonesianNameGenerator;
  
  // Demographics data for each shift
  private demographics: Record<ShiftType, ShiftDemographics> = {
    [ShiftType.Morning]: {
      customerTypes: [
        {
          name: "School Student",
          frequencyWeight: 40,
          priceThreshold: 0.7, // More price sensitive
          patienceModifier: 0.8, // Less patient
          menuPreferences: ["regular", "tea", "coffee"]
        },
        {
          name: "Office Worker",
          frequencyWeight: 45,
          priceThreshold: 1.2, // Less price sensitive
          patienceModifier: 0.9, // Average patience
          menuPreferences: ["special", "coffee", "friedWontons"]
        },
        {
          name: "Morning Jogger",
          frequencyWeight: 15,
          priceThreshold: 1.3, // Less price sensitive
          patienceModifier: 1.2, // More patient
          menuPreferences: ["super", "special", "tea"]
        }
      ],
      totalCustomerModifier: 0.9, // 90% of base customers
      rushHourChance: 0.3 // 30% chance of rush hour
    },
    [ShiftType.Evening]: {
      customerTypes: [
        {
          name: "Returning Worker",
          frequencyWeight: 50,
          priceThreshold: 1.0, // Average price sensitivity
          patienceModifier: 0.7, // Less patient (tired after work)
          menuPreferences: ["special", "super", "coffee", "friedWontons"]
        },
        {
          name: "Family",
          frequencyWeight: 30,
          priceThreshold: 1.1, // Less price sensitive
          patienceModifier: 0.9, // Average patience
          menuPreferences: ["regular", "special", "tea", "syrupDrink"]
        },
        {
          name: "Tourist",
          frequencyWeight: 20,
          priceThreshold: 1.3, // Less price sensitive
          patienceModifier: 1.1, // More patient
          menuPreferences: ["super", "special", "syrupDrink"]
        }
      ],
      totalCustomerModifier: 1.2, // 120% of base customers
      rushHourChance: 0.5 // 50% chance of rush hour
    },
    [ShiftType.Night]: {
      customerTypes: [
        {
          name: "Student",
          frequencyWeight: 35,
          priceThreshold: 0.8, // More price sensitive
          patienceModifier: 1.2, // More patient
          menuPreferences: ["regular", "coffee"]
        },
        {
          name: "Night Owl",
          frequencyWeight: 25,
          priceThreshold: 1.1, // Less price sensitive
          patienceModifier: 1.0, // Average patience
          menuPreferences: ["special", "super", "coffee"]
        },
        {
          name: "Late Worker",
          frequencyWeight: 20,
          priceThreshold: 1.2, // Less price sensitive
          patienceModifier: 0.8, // Less patient
          menuPreferences: ["super", "coffee", "friedWontons"]
        },
        {
          name: "Party Goer",
          frequencyWeight: 20,
          priceThreshold: 0.9, // Price sensitive
          patienceModifier: 0.5, // Very impatient
          menuPreferences: ["regular", "special", "tea"]
        }
      ],
      totalCustomerModifier: 0.75, // 75% of base customers
      rushHourChance: 0.2 // 20% chance of rush hour
    }
  };

  constructor() {
    this.nameGenerator = new IndonesianNameGenerator();
  }

  /**
   * Connect the ShiftManager to the event bus
   */
  setEventBus(eventBus: EventEmitter<GameEvents>): void {
    this.eventBus = eventBus;
  }

  /**
   * Set the customer manager reference
   */
  setCustomerManager(customerManager: CustomerManager): void {
    this.customerManager = customerManager;
  }

  /**
   * Initialize shift-related state for a new game or when loading a saved game
   */
  initializeShiftState(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Initialize shift info if it doesn't exist
    if (!newState.currentShift) {
      newState.currentShift = {
        type: ShiftType.Morning,
        isRushHour: false,
        customerMultiplier: 1.0,
        customerTypeDistribution: {}
      };
    }
    
    return newState;
  }

  /**
   * Start a new shift
   * @param state Current game state
   * @param shiftType Type of shift to start
   */
  startShift(state: GameState, shiftType: ShiftType): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Set the current shift
    const shiftData = this.demographics[shiftType];
    const isRushHour = Math.random() < shiftData.rushHourChance;
    
    newState.currentShift = {
      type: shiftType,
      isRushHour: isRushHour,
      customerMultiplier: shiftData.totalCustomerModifier * (isRushHour ? 1.5 : 1.0),
      customerTypeDistribution: this.calculateCustomerTypeDistribution(shiftType)
    };
    
    // Emit shift started event
    if (this.eventBus) {
      this.eventBus.emit("shift:started", {
        shiftType,
        isRushHour,
        customerMultiplier: newState.currentShift.customerMultiplier
      });
      
      // Emit rush hour message if applicable
      if (isRushHour) {
        this.eventBus.emit("shift:rushhour", {
          message: `It's a rush hour during the ${shiftType} shift! Expect more customers than usual.`
        });
      }
    }
    
    return newState;
  }

  /**
   * End the current shift
   * @param state Current game state
   */
  endShift(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Record shift data in shift history if needed
    if (!newState.shiftHistory) {
      newState.shiftHistory = [];
    }
    
    // Store shift results
    if (newState.currentShift) {
      newState.shiftHistory.push({
        day: newState.day,
        type: newState.currentShift.type,
        sales: newState.dailyStats.sales,
        revenue: newState.dailyStats.revenue,
        profit: newState.dailyStats.profit
      });
    }
    
    // Emit shift ended event
    if (this.eventBus) {
      this.eventBus.emit("shift:ended", {
        shiftType: newState.currentShift?.type,
        sales: newState.dailyStats.sales,
        revenue: newState.dailyStats.revenue,
        profit: newState.dailyStats.profit
      });
    }
    
    return newState;
  }

  /**
   * Calculate customer type distribution for a shift
   */
  private calculateCustomerTypeDistribution(shiftType: ShiftType): Record<string, number> {
    const distribution: Record<string, number> = {};
    const customerTypes = this.demographics[shiftType].customerTypes;
    
    // Calculate total weight
    const totalWeight = customerTypes.reduce((total, type) => total + type.frequencyWeight, 0);
    
    // Calculate percentage for each customer type
    customerTypes.forEach(type => {
      distribution[type.name] = type.frequencyWeight / totalWeight;
    });
    
    return distribution;
  }

  /**
   * Get customer demographic data for a specific shift
   */
  getShiftDemographics(shiftType: ShiftType): ShiftDemographics {
    return this.demographics[shiftType];
  }

  /**
   * Modify a customer based on the current shift demographics
   */
  applyShiftCustomerModifiers(customer: Customer, shiftType: ShiftType): Customer {
    const shiftData = this.demographics[shiftType];
    
    // Find matching customer type or use default values
    const customerTypeData = shiftData.customerTypes.find(
      type => type.name === customer.type
    ) || shiftData.customerTypes[0];
    
    // Apply modifiers to customer
    customer.patienceModifier *= customerTypeData.patienceModifier;
    customer.priceThreshold *= customerTypeData.priceThreshold;
    
    // Apply menu preferences if customer doesn't have any yet
    if (!customer.preferences || customer.preferences.length === 0) {
      // Randomly select 1-2 menu preferences from the customer type
      const preferenceCount = Math.floor(Math.random() * 2) + 1;
      const shuffledPreferences = [...customerTypeData.menuPreferences].sort(() => Math.random() - 0.5);
      customer.menuPreferences = shuffledPreferences.slice(0, preferenceCount);
    }
    
    return customer;
  }

  /**
   * Generate a customer appropriate for the current shift
   */
  generateShiftCustomer(shiftType: ShiftType): Customer | null {
    if (!this.customerManager) return null;
    
    // Generate a base customer
    const customer = this.customerManager.generateCustomer();
    
    // Determine customer type based on shift demographics
    const shiftData = this.demographics[shiftType];
    
    // Weighted selection of customer type
    const totalWeight = shiftData.customerTypes.reduce((total, type) => total + type.frequencyWeight, 0);
    let randomValue = Math.random() * totalWeight;
    
    let selectedType = shiftData.customerTypes[0];
    for (const type of shiftData.customerTypes) {
      randomValue -= type.frequencyWeight;
      if (randomValue <= 0) {
        selectedType = type;
        break;
      }
    }
    
    // Set customer type
    customer.type = selectedType.name;
    
    // Apply appropriate modifiers
    return this.applyShiftCustomerModifiers(customer, shiftType);
  }

  /**
   * Get customer count modifier for a shift
   */
  getCustomerModifier(shiftType: ShiftType, isRushHour: boolean): number {
    const baseModifier = this.demographics[shiftType].totalCustomerModifier;
    return isRushHour ? baseModifier * 1.5 : baseModifier;
  }
}