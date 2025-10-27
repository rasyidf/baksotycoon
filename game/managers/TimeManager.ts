import { EventEmitter } from "../events/EventEmitter"
import type { GameEvents } from "../events/GameEvents"
import type { GameState, ShiftType } from "../types"
import { ITimer } from "../ITimer"

/**
 * Manages the passage of time in the game, including day progression and shifts
 */
export default class TimeManager {
  private eventBus: EventEmitter<GameEvents> | null = null
  private timer: ITimer
  private currentShift: ShiftType | null = null
  private shiftInProgress: boolean = false
  private shiftTimeRemaining: number = 0
  private shiftLength: number = 0
  private shiftInterval: string | number | null = null

  constructor(timer: ITimer) {
    this.timer = timer
  }

  /**
   * Connect the TimeManager to the event bus
   */
  setEventBus(eventBus: EventEmitter<GameEvents>): void {
    this.eventBus = eventBus
  }

  /**
   * Initialize time-related state for a new game or when loading a saved game
   */
  initializeTimeState(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Initialize shift type if it doesn't exist
    if (!newState.currentShift) {
      newState.currentShift = ShiftType.Morning
    }
    
    // Initialize time-related properties
    if (newState.shiftHistory === undefined) {
      newState.shiftHistory = []
    }
    
    return newState
  }

  /**
   * Start a specific shift (Morning, Evening, Night)
   * @param state Current game state
   * @param shiftType The type of shift to start
   * @returns Updated game state
   */
  startShift(state: GameState, shiftType: ShiftType): GameState {
    if (this.shiftInProgress) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Shift already in progress" })
      }
      return state
    }
    
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Set the current shift
    this.currentShift = shiftType
    this.shiftInProgress = true
    
    // Set shift length in milliseconds (Could vary by shift type)
    this.shiftLength = this.getShiftLength(shiftType)
    this.shiftTimeRemaining = this.shiftLength
    
    // Update the game state
    newState.currentShift = shiftType
    newState.shiftInProgress = true
    
    // Emit shift started event
    if (this.eventBus) {
      this.eventBus.emit("shift:start", { 
        shiftType,
        state: newState
      })
    }
    
    // Start shift timer
    this.startShiftTimer()
    
    return newState
  }

  /**
   * End the current shift
   * @param state Current game state
   * @returns Updated game state
   */
  endShift(state: GameState): GameState {
    if (!this.shiftInProgress) {
      return state
    }
    
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Reset shift-related properties
    this.shiftInProgress = false
    this.currentShift = null
    
    // Clear the shift timer
    if (this.shiftInterval !== null) {
      this.timer.clearInterval(this.shiftInterval)
      this.shiftInterval = null
    }
    
    // Update the game state
    newState.shiftInProgress = false
    newState.currentShift = null
    
    // Emit shift ended event
    if (this.eventBus) {
      this.eventBus.emit("shift:end", { 
        state: newState
      })
    }
    
    return newState
  }

  /**
   * Advance to the next day
   * @param state Current game state
   * @returns Updated game state
   */
  advanceDay(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Make sure any ongoing shift is ended
    if (this.shiftInProgress) {
      newState = this.endShift(newState)
    }
    
    // Increment the day
    newState.day += 1
    
    // Reset daily stats
    newState.dailyStats = {
      sales: 0,
      revenue: 0,
      expenses: 0,
      profit: 0,
      itemsSold: {}
    }
    
    // Generate weather for the day
    if (this.eventBus) {
      this.eventBus.emit("day:advance", {
        day: newState.day,
        state: newState
      })
    }
    
    return newState
  }

  /**
   * Get the length of a shift in milliseconds
   * @param shiftType Type of shift
   * @returns Shift length in ms
   */
  private getShiftLength(shiftType: ShiftType): number {
    switch (shiftType) {
      case "morning":
        return 60000 // 1 minute for testing
      case "evening":
        return 60000 // 1 minute for testing
      case "night":
        return 90000 // 1.5 minutes for testing
      default:
        return 60000 // Default to 1 minute
    }
  }

  /**
   * Start the shift timer that counts down shift time
   */
  private startShiftTimer(): void {
    // Clear any existing timer
    if (this.shiftInterval !== null) {
      this.timer.clearInterval(this.shiftInterval)
    }
    
    // Start a new timer
    this.shiftInterval = this.timer.setInterval(() => {
      // Decrease remaining time
      this.shiftTimeRemaining -= 1000
      
      // Calculate progress
      const progress = 1 - (this.shiftTimeRemaining / this.shiftLength)
      
      // Emit progress update event
      if (this.eventBus) {
        this.eventBus.emit("shift:progress", progress)
      }
      
      // End shift if time is up
      if (this.shiftTimeRemaining <= 0) {
        if (this.eventBus) {
          this.eventBus.emit("shift:timeUp", {})
        }
        this.timer.clearInterval(this.shiftInterval)
        this.shiftInterval = null
      }
    }, 1000)
  }

  /**
   * Get information about the current shift
   */
  getShiftInfo(): {
    shiftType: ShiftType | null,
    inProgress: boolean,
    timeRemaining: number,
    totalLength: number,
    progress: number
  } {
    return {
      shiftType: this.currentShift,
      inProgress: this.shiftInProgress,
      timeRemaining: this.shiftTimeRemaining,
      totalLength: this.shiftLength,
      progress: this.shiftInProgress ? 1 - (this.shiftTimeRemaining / this.shiftLength) : 0
    }
  }
  
  /**
   * Pause the shift timer
   */
  pauseShift(): void {
    if (this.shiftInterval !== null) {
      this.timer.clearInterval(this.shiftInterval)
      this.shiftInterval = null
    }
    
    if (this.eventBus) {
      this.eventBus.emit("shift:pause", {})
    }
  }
  
  /**
   * Resume the shift timer
   */
  resumeShift(): void {
    if (!this.shiftInProgress) return
    
    this.startShiftTimer()
    
    if (this.eventBus) {
      this.eventBus.emit("shift:resume", {})
    }
  }
  
  /**
   * Get the customer multiplier for the current shift type
   * Different shifts have different customer flows
   */
  getShiftCustomerMultiplier(shiftType: ShiftType): number {
    switch (shiftType) {
      case "morning":
        return 1.0 // Base multiplier
      case "evening":
        return 1.2 // More customers in the evening
      case "night":
        return 0.8 // Fewer customers at night, but potentially higher spending
      default:
        return 1.0
    }
  }
  
  /**
   * Get the price sensitivity multiplier for the current shift
   * Different shifts have different price sensitivities
   */
  getShiftPriceSensitivityMultiplier(shiftType: ShiftType): number {
    switch (shiftType) {
      case "morning":
        return 1.2 // Morning customers more price sensitive
      case "evening":
        return 1.0 // Base sensitivity
      case "night":
        return 0.8 // Night customers less price sensitive
      default:
        return 1.0
    }
  }

  /**
   * Change the current shift type
   * @param state Current game state
   * @param shiftType The new shift type
   */
  changeShift(state: GameState, shiftType: ShiftType): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Record previous shift in history
    if (newState.currentShift) {
      if (!newState.shiftHistory) newState.shiftHistory = []
      
      newState.shiftHistory.push({
        day: newState.day,
        shift: newState.currentShift,
        sales: newState.dailyStats.sales,
        profit: newState.dailyStats.profit
      })
      
      // Trim history if it gets too long
      if (newState.shiftHistory.length > 30) {
        newState.shiftHistory = newState.shiftHistory.slice(-30)
      }
    }
    
    // Set new shift
    newState.currentShift = shiftType
    
    // Emit shift changed event
    if (this.eventBus) {
      this.eventBus.emit("time:shift:changed", { 
        previousShift: state.currentShift,
        currentShift: shiftType
      })
    }
    
    return newState
  }

  /**
   * Start a new day with the specified shift
   * @param state Current game state
   * @param shiftType The shift type to start with
   */
  startNewDay(state: GameState, shiftType: ShiftType): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Increment day counter
    newState.day += 1
    
    // Set current shift
    newState.currentShift = shiftType
    
    // Reset daily stats
    newState.dailyStats = {
      sales: 0,
      revenue: 0,
      expenses: 0,
      profit: 0,
      itemsSold: {}
    }
    
    // Emit new day started event
    if (this.eventBus) {
      this.eventBus.emit("time:day:started", { 
        day: newState.day,
        shift: shiftType
      })
    }
    
    return newState
  }

  /**
   * Get typical customer types for a shift
   * @param shiftType Shift type to check
   */
  getShiftCustomerTypes(shiftType: ShiftType): string[] {
    switch (shiftType) {
      case ShiftType.Morning:
        return ["student", "office_worker", "parent"]
      case ShiftType.Evening:
        return ["office_worker", "family", "couple"]
      case ShiftType.Night:
        return ["student", "young_adult", "night_worker"]
      default:
        return ["general"]
    }
  }

  /**
   * Get menu preferences for a specific shift
   * @param shiftType Shift type to check
   */
  getShiftMenuPreferences(shiftType: ShiftType): Record<string, number> {
    // Higher number means more preferred
    switch (shiftType) {
      case ShiftType.Morning:
        return {
          "regular": 1.2,
          "special": 0.8,
          "super": 0.6,
          "tea": 1.5,
          "coffee": 1.8,
          "syrupDrink": 1.0,
          "friedWontons": 0.8
        }
      case ShiftType.Evening:
        return {
          "regular": 1.0,
          "special": 1.2,
          "super": 1.0,
          "tea": 1.2,
          "coffee": 0.8,
          "syrupDrink": 1.2,
          "friedWontons": 1.5
        }
      case ShiftType.Night:
        return {
          "regular": 0.8,
          "special": 1.0,
          "super": 1.5,
          "tea": 0.6,
          "coffee": 1.5,
          "syrupDrink": 1.0,
          "friedWontons": 1.2
        }
      default:
        // Equal preference
        return {
          "regular": 1.0,
          "special": 1.0,
          "super": 1.0,
          "tea": 1.0,
          "coffee": 1.0,
          "syrupDrink": 1.0,
          "friedWontons": 1.0
        }
    }
  }

  /**
   * Get shift description to display to player
   * @param shiftType Shift type to describe
   */
  getShiftDescription(shiftType: ShiftType): string {
    switch (shiftType) {
      case ShiftType.Morning:
        return "Morning Shift: School kids and office workers are your main customers. They often prefer simpler orders and hot drinks."
      case ShiftType.Evening:
        return "Evening Shift: Workers returning home and families are looking for dinner. They prefer special dishes and sides."
      case ShiftType.Night:
        return "Night Shift: Students and night owls are your main customers. They often order premium dishes and coffee."
      default:
        return "General Shift: Various customers throughout the day."
    }
  }
}