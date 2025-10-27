import type { WeatherEffect } from '../types'
import { EventEmitter } from '../events/EventEmitter'
import type { GameEvents } from '../events/GameEvents'

/**
 * WeatherManager handles weather simulation and its effects on gameplay
 */
export default class WeatherManager {
  private weatherEffects: WeatherEffect[]
  private currentWeather: WeatherEffect
  private eventBus: EventEmitter<GameEvents> | null = null

  constructor() {
    // Define available weather types
    this.weatherEffects = [
      {
        type: "sunny", 
        customerModifier: 1.2,    // More customers on sunny days
        priceModifier: 1.0        // Normal pricing sensitivity
      },
      {
        type: "rainy",
        customerModifier: 0.8,    // Fewer customers in rain
        priceModifier: 0.9        // People are more price sensitive in rain
      },
      {
        type: "cloudy",
        customerModifier: 1.0,    // Normal customer numbers
        priceModifier: 1.1        // People are less price sensitive on cloudy days
      }
    ]
    
    // Start with sunny weather as default
    this.currentWeather = this.weatherEffects[0]
  }
  
  /**
   * Sets the event bus for emitting weather events
   */
  setEventBus(eventBus: EventEmitter<GameEvents>): void {
    this.eventBus = eventBus
  }
  
  /**
   * Get current weather effect
   */
  getCurrentWeather(): WeatherEffect {
    return this.currentWeather
  }
  
  /**
   * Randomly change the weather at the start of each day
   */
  generateDailyWeather(): WeatherEffect {
    // Random selection from weather types
    const randomIndex = Math.floor(Math.random() * this.weatherEffects.length)
    this.currentWeather = this.weatherEffects[randomIndex]
    
    // Emit weather change event
    if (this.eventBus) {
      this.eventBus.emit('weather:change', { weather: this.currentWeather })
    }
    
    return this.currentWeather
  }
  
  /**
   * Apply weather effects to the number of customers
   * @param baseCustomers Base number of customers
   * @returns Adjusted number of customers
   */
  applyCustomerModifier(baseCustomers: number): number {
    return Math.floor(baseCustomers * this.currentWeather.customerModifier)
  }
  
  /**
   * Apply weather effects to customer willingness to pay
   * @param baseWillingness Base willingness score
   * @returns Adjusted willingness score
   */
  applyPriceModifier(baseWillingness: number): number {
    return baseWillingness * this.currentWeather.priceModifier
  }
}