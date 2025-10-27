import type { Equipment, GameState, IngredientUpgrade, Location } from "../types"
import { EventEmitter } from "../events/EventEmitter"
import type { GameEvents } from "../events/GameEvents"

/**
 * StoreManager handles store locations, equipment, and ingredient upgrades
 */
export class StoreManager {
  private eventBus: EventEmitter<GameEvents> | null = null

  /**
   * Set the event bus for emitting store-related events
   */
  setEventBus(eventBus: EventEmitter<GameEvents>): void {
    this.eventBus = eventBus
  }

  /**
   * Initialize store-related state for a new game or when loading a saved game
   */
  initializeStoreState(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Initialize locations if they don't exist
    if (!newState.locations) {
      newState.locations = {
        // Start with a basic street vendor location
        "street-vendor": {
          id: "street-vendor",
          name: "Street Vendor",
          description: "A simple cart on the side of the road",
          rentalCost: 5000,
          purchasePrice: 50000,
          maintenanceCost: 1000,
          customerMultiplier: 1.0,
          owned: false,
          rented: true,
          isUnlocked: true,
          equipmentSlots: 2,
          installedEquipment: []
        },
        // Other location types that can be unlocked
        "food-court": {
          id: "food-court",
          name: "Food Court Stall",
          description: "A small stall in a local food court with regular foot traffic",
          rentalCost: 10000,
          purchasePrice: 100000,
          maintenanceCost: 2500,
          customerMultiplier: 1.5,
          owned: false,
          rented: false,
          isUnlocked: false,
          equipmentSlots: 3,
          installedEquipment: []
        },
        "small-restaurant": {
          id: "small-restaurant",
          name: "Small Restaurant",
          description: "Your own small restaurant with indoor seating",
          rentalCost: 25000,
          purchasePrice: 250000,
          maintenanceCost: 5000,
          customerMultiplier: 2.0,
          owned: false,
          rented: false,
          isUnlocked: false,
          equipmentSlots: 5,
          installedEquipment: []
        }
      }
      
      // Set active location to street vendor
      newState.activeLocationId = "street-vendor"
    }
    
    // Initialize equipment if it doesn't exist
    if (!newState.equipment) {
      newState.equipment = {
        // Cooking tools
        "basic-stove": {
          id: "basic-stove",
          name: "Basic Stove",
          description: "A simple gas stove",
          type: "cooking",
          price: 10000,
          maintenanceCost: 500,
          efficiencyBonus: 0.1,
          qualityBonus: 0,
          purchased: true,
          installedAt: "street-vendor"
        },
        "premium-stove": {
          id: "premium-stove",
          name: "Premium Stove",
          description: "High-quality stove for faster cooking",
          type: "cooking",
          price: 25000,
          maintenanceCost: 1000,
          efficiencyBonus: 0.2,
          qualityBonus: 0.1,
          purchased: false,
          installedAt: null
        },
        "commercial-stove": {
          id: "commercial-stove",
          name: "Commercial Stove",
          description: "Professional-grade stove for restaurants",
          type: "cooking",
          price: 75000,
          maintenanceCost: 2500,
          efficiencyBonus: 0.4,
          qualityBonus: 0.2,
          purchased: false,
          installedAt: null
        },
        // Preparation tools
        "basic-mixer": {
          id: "basic-mixer",
          name: "Basic Mixer",
          description: "Simple manual mixer for meatballs",
          type: "preparation",
          price: 5000,
          maintenanceCost: 300,
          efficiencyBonus: 0.05,
          qualityBonus: 0,
          purchased: true,
          installedAt: "street-vendor"
        },
        "electric-mixer": {
          id: "electric-mixer",
          name: "Electric Mixer",
          description: "Electric mixer for consistent meatballs",
          type: "preparation",
          price: 15000,
          maintenanceCost: 750,
          efficiencyBonus: 0.15,
          qualityBonus: 0.1,
          purchased: false,
          installedAt: null
        },
        "commercial-mixer": {
          id: "commercial-mixer",
          name: "Commercial Mixer",
          description: "Large commercial mixer for high volume",
          type: "preparation",
          price: 50000,
          maintenanceCost: 1500,
          efficiencyBonus: 0.3,
          qualityBonus: 0.2,
          purchased: false,
          installedAt: null
        },
        // Storage equipment
        "small-fridge": {
          id: "small-fridge",
          name: "Small Refrigerator",
          description: "Basic refrigerator for ingredients",
          type: "storage",
          price: 12000,
          maintenanceCost: 600,
          efficiencyBonus: 0,
          qualityBonus: 0.05,
          purchased: false,
          installedAt: null
        },
        "large-fridge": {
          id: "large-fridge",
          name: "Large Refrigerator",
          description: "Spacious refrigerator for more ingredients",
          type: "storage",
          price: 30000,
          maintenanceCost: 1200,
          efficiencyBonus: 0.1,
          qualityBonus: 0.1,
          purchased: false,
          installedAt: null
        },
        // Display equipment
        "basic-display": {
          id: "basic-display",
          name: "Basic Food Display",
          description: "Simple display case for food",
          type: "display",
          price: 8000,
          maintenanceCost: 400,
          efficiencyBonus: 0.05,
          qualityBonus: 0.05,
          purchased: false,
          installedAt: null
        },
        "premium-display": {
          id: "premium-display",
          name: "Premium Food Display",
          description: "Attractive display case that keeps food fresh",
          type: "display",
          price: 20000,
          maintenanceCost: 1000,
          efficiencyBonus: 0.1,
          qualityBonus: 0.15,
          purchased: false,
          installedAt: null
        }
      }
    }
    
    // Initialize ingredient upgrades if they don't exist
    if (!newState.ingredientUpgrades) {
      newState.ingredientUpgrades = {
        "premium-meat": {
          id: "premium-meat",
          name: "Premium Meat Supply",
          description: "Higher quality meat from a premium supplier",
          price: 15000,
          qualityBonus: 0.2,
          affectedIngredientIds: ["beef", "chicken"],
          purchased: false
        },
        "imported-spices": {
          id: "imported-spices",
          name: "Imported Spices",
          description: "Exotic spices imported for superior flavor",
          price: 10000,
          qualityBonus: 0.15,
          affectedIngredientIds: ["spices", "salt", "pepper"],
          purchased: false
        },
        "organic-vegetables": {
          id: "organic-vegetables",
          name: "Organic Vegetables",
          description: "Fresh, organic vegetables from local farms",
          price: 8000,
          qualityBonus: 0.1,
          affectedIngredientIds: ["green-onion", "vegetables"],
          purchased: false
        },
        "premium-rice": {
          id: "premium-rice",
          name: "Premium Rice Supply",
          description: "High-quality rice for noodles and sides",
          price: 7500,
          qualityBonus: 0.1,
          affectedIngredientIds: ["rice", "noodles"],
          purchased: false
        },
        "artisanal-milk": {
          id: "artisanal-milk",
          name: "Artisanal Milk",
          description: "High-quality milk from local dairy farms",
          price: 9000,
          qualityBonus: 0.15,
          affectedIngredientIds: ["milk", "cream"],
          purchased: false
        },
        "premium-tea": {
          id: "premium-tea",
          name: "Premium Tea Leaves",
          description: "High-quality tea leaves for beverages",
          price: 8500,
          qualityBonus: 0.15,
          affectedIngredientIds: ["tea-leaves"],
          purchased: false
        }
      }
    }
    
    return newState
  }

  /**
   * Get the active location
   */
  getActiveLocation(state: GameState): Location | null {
    if (!state.activeLocationId || !state.locations) return null
    return state.locations[state.activeLocationId] || null
  }

  /**
   * Set the active location
   */
  setActiveLocation(state: GameState, locationId: string): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Check if the location exists and is rented or owned
    if (
      !newState.locations?.[locationId] || 
      (!newState.locations[locationId].rented && !newState.locations[locationId].owned)
    ) {
      return state
    }
    
    // Set the active location
    newState.activeLocationId = locationId
    
    // Emit event if event bus exists
    if (this.eventBus) {
      this.eventBus.emit('store:location:active', { locationId })
    }
    
    return newState
  }

  /**
   * Purchase or rent a location
   */
  acquireLocation(state: GameState, locationId: string, shouldBuy: boolean): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Check if the location exists and is unlocked
    if (!newState.locations?.[locationId] || !newState.locations[locationId].isUnlocked) {
      return state
    }
    
    const location = newState.locations[locationId]
    
    // Check if already owned or rented
    if (location.owned || location.rented) {
      return state
    }
    
    // Check if player can afford it
    const cost = shouldBuy ? location.purchasePrice : location.rentalCost
    if (newState.money < cost) {
      if (this.eventBus) {
        this.eventBus.emit('error', { message: 'Not enough money to acquire this location' })
      }
      return state
    }
    
    // Process the purchase/rental
    if (shouldBuy) {
      location.owned = true
      newState.money -= location.purchasePrice
      
      // Emit event if event bus exists
      if (this.eventBus) {
        this.eventBus.emit('store:location:purchased', { 
          locationId,
          cost: location.purchasePrice
        })
      }
    } else {
      location.rented = true
      newState.money -= location.rentalCost
      
      // Emit event if event bus exists
      if (this.eventBus) {
        this.eventBus.emit('store:location:rented', { 
          locationId,
          cost: location.rentalCost
        })
      }
    }
    
    return newState
  }

  /**
   * Unlock a new location type
   */
  unlockLocation(state: GameState, locationId: string): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Check if the location exists
    if (!newState.locations?.[locationId]) {
      return state
    }
    
    // Unlock the location
    newState.locations[locationId].isUnlocked = true
    
    // Emit event if event bus exists
    if (this.eventBus) {
      this.eventBus.emit('store:location:unlocked', { locationId })
    }
    
    return newState
  }

  /**
   * Get equipment installed at a specific location
   */
  getEquipmentAtLocation(state: GameState, locationId: string): Equipment[] {
    const result: Equipment[] = []
    
    if (!state.equipment) return result
    
    for (const equipment of Object.values(state.equipment)) {
      if (equipment.installedAt === locationId) {
        result.push(equipment)
      }
    }
    
    return result
  }

  /**
   * Purchase a piece of equipment
   */
  purchaseEquipment(state: GameState, equipmentId: string): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Check if the equipment exists and isn't already purchased
    if (
      !newState.equipment?.[equipmentId] || 
      newState.equipment[equipmentId].purchased
    ) {
      return state
    }
    
    const equipment = newState.equipment[equipmentId]
    
    // Check if player can afford it
    if (newState.money < equipment.price) {
      if (this.eventBus) {
        this.eventBus.emit('error', { message: 'Not enough money to buy this equipment' })
      }
      return state
    }
    
    // Process the purchase
    equipment.purchased = true
    newState.money -= equipment.price
    
    // Emit event if event bus exists
    if (this.eventBus) {
      this.eventBus.emit('store:equipment:purchased', { 
        equipmentId,
        cost: equipment.price
      })
    }
    
    return newState
  }

  /**
   * Install equipment at a location
   */
  installEquipment(state: GameState, equipmentId: string, locationId: string): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Check if the equipment and location exist
    if (
      !newState.equipment?.[equipmentId] || 
      !newState.locations?.[locationId]
    ) {
      return state
    }
    
    const equipment = newState.equipment[equipmentId]
    const location = newState.locations[locationId]
    
    // Check if equipment is purchased
    if (!equipment.purchased) {
      if (this.eventBus) {
        this.eventBus.emit('error', { message: 'You need to purchase this equipment first' })
      }
      return state
    }
    
    // Check if location is owned or rented
    if (!location.owned && !location.rented) {
      if (this.eventBus) {
        this.eventBus.emit('error', { message: 'You need to own or rent this location first' })
      }
      return state
    }
    
    // Check if there's available equipment slots
    const installedCount = this.getEquipmentAtLocation(newState, locationId).length
    if (installedCount >= location.equipmentSlots) {
      if (this.eventBus) {
        this.eventBus.emit('error', { message: 'No more equipment slots available at this location' })
      }
      return state
    }
    
    // If equipment is installed elsewhere, uninstall it first
    if (equipment.installedAt) {
      // Find the old location
      const oldLocation = newState.locations[equipment.installedAt]
      if (oldLocation) {
        oldLocation.installedEquipment = oldLocation.installedEquipment.filter((id: string) => id !== equipmentId)
      }
    }
    
    // Install the equipment
    equipment.installedAt = locationId
    location.installedEquipment.push(equipmentId)
    
    // Emit event if event bus exists
    if (this.eventBus) {
      this.eventBus.emit('store:equipment:installed', { 
        equipmentId,
        locationId
      })
    }
    
    return newState
  }

  /**
   * Uninstall equipment from its current location
   */
  uninstallEquipment(state: GameState, equipmentId: string): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Check if the equipment exists
    if (!newState.equipment?.[equipmentId]) {
      return state
    }
    
    const equipment = newState.equipment[equipmentId]
    
    // Check if equipment is installed somewhere
    if (!equipment.installedAt) {
      return state
    }
    
    // Find the location and remove the equipment
    const locationId = equipment.installedAt
    const location = newState.locations?.[locationId]
    
    if (location) {
      location.installedEquipment = location.installedEquipment.filter((id: string) => id !== equipmentId)
    }
    
    // Mark as uninstalled
    equipment.installedAt = null
    
    // Emit event if event bus exists
    if (this.eventBus) {
      this.eventBus.emit('store:equipment:uninstalled', { equipmentId })
    }
    
    return newState
  }

  /**
   * Purchase an ingredient upgrade
   */
  purchaseIngredientUpgrade(state: GameState, upgradeId: string): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Check if the upgrade exists and isn't already purchased
    if (
      !newState.ingredientUpgrades?.[upgradeId] || 
      newState.ingredientUpgrades[upgradeId].purchased
    ) {
      return state
    }
    
    const upgrade = newState.ingredientUpgrades[upgradeId]
    
    // Check if player can afford it
    if (newState.money < upgrade.price) {
      if (this.eventBus) {
        this.eventBus.emit('error', { message: 'Not enough money to buy this ingredient upgrade' })
      }
      return state
    }
    
    // Process the purchase
    upgrade.purchased = true
    newState.money -= upgrade.price
    
    // Emit event if event bus exists
    if (this.eventBus) {
      this.eventBus.emit('store:ingredient:upgraded', { 
        upgradeId,
        cost: upgrade.price
      })
    }
    
    return newState
  }

  /**
   * Calculate equipment bonuses for a specific location
   */
  calculateEquipmentBonuses(state: GameState, locationId: string): { efficiency: number, quality: number } {
    let efficiencyBonus = 0
    let qualityBonus = 0
    
    // Get equipment at this location
    const equipment = this.getEquipmentAtLocation(state, locationId)
    
    // Sum up bonuses
    for (const item of equipment) {
      efficiencyBonus += item.efficiencyBonus
      qualityBonus += item.qualityBonus
    }
    
    return { efficiency: efficiencyBonus, quality: qualityBonus }
  }

  /**
   * Calculate ingredient quality bonus from upgrades
   */
  calculateIngredientBonus(state: GameState, ingredientId: string): number {
    let qualityBonus = 0
    
    if (!state.ingredientUpgrades) return qualityBonus
    
    // Check each upgrade to see if it affects this ingredient
    for (const upgrade of Object.values(state.ingredientUpgrades)) {
      if (upgrade.purchased && upgrade.affectedIngredientIds.includes(ingredientId)) {
        qualityBonus += upgrade.qualityBonus
      }
    }
    
    return qualityBonus
  }

  /**
   * Calculate daily expenses for rent and maintenance
   */
  calculateDailyExpenses(state: GameState): { rent: number, maintenance: number } {
    let rent = 0
    let maintenance = 0
    
    // Calculate rent for all rented locations
    if (state.locations) {
      for (const location of Object.values(state.locations)) {
        if (location.rented) {
          rent += location.rentalCost / 30 // Daily rent
        }
        
        if (location.rented || location.owned) {
          maintenance += location.maintenanceCost
        }
      }
    }
    
    // Add equipment maintenance costs
    if (state.equipment) {
      for (const equipment of Object.values(state.equipment)) {
        if (equipment.owned && equipment.installedAt) {
          maintenance += equipment.maintenanceCost
        }
      }
    }
    

    if (state.equipment) {
      for (const equipment of Object.values(state.equipment)) {
        if (equipment.owned && equipment.installedAt) {
          maintenance += equipment.maintenanceCost
        }
      }
    }
    
    return { rent, maintenance }
  }

  /**
   * Check if player can cover daily expenses
   */
  canCoverDailyExpenses(state: GameState): boolean {
    const { rent, maintenance } = this.calculateDailyExpenses(state)
    return state.money >= (rent + maintenance)
  }

  /**
   * Apply daily expenses and return updated state
   */
  applyDailyExpenses(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state))
    
    // Calculate expenses
    const { rent, maintenance } = this.calculateDailyExpenses(state)
    const totalExpenses = rent + maintenance
    
    // Deduct expenses
    newState.money -= totalExpenses
    
    // Track these expenses in daily stats
    if (!newState.dailyStats.operationalExpenses) {
      newState.dailyStats.operationalExpenses = 0
    }
    newState.dailyStats.operationalExpenses += totalExpenses
    newState.dailyStats.expenses += totalExpenses
    
    // Update profit calculation
    newState.dailyStats.profit = newState.dailyStats.revenue - newState.dailyStats.expenses
    
    // Emit event if event bus exists
    if (this.eventBus) {
      this.eventBus.emit('store:expenses:applied', {
        rent,
        maintenance,
        total: totalExpenses
      })
    }
    
    return newState
  }
}

export default StoreManager;