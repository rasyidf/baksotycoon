import { EventEmitter } from "../events/EventEmitter";
import type { GameEvents } from "../events/GameEvents";
import type { GameState } from "../types";

/**
 * Progress trigger types
 */
export enum ProgressTriggerType {
  MONEY = "money",
  DAY = "day",
  REPUTATION = "reputation",
  CUSTOMER_COUNT = "customer_count",
  SALES = "sales",
  RECIPE_QUALITY = "recipe_quality",
  STAFF_COUNT = "staff_count",
  ACHIEVEMENT = "achievement",
  LOCATION = "location",
  RESEARCH = "research"
}

/**
 * Progress unlock types
 */
export enum ProgressUnlockType {
  FEATURE = "feature",
  LOCATION = "location",
  RECIPE = "recipe",
  EQUIPMENT = "equipment",
  STORY = "story",
  FRANCHISE = "franchise"
}

/**
 * Progress milestone interface
 */
export interface ProgressMilestone {
  id: string;
  name: string;
  description: string;
  triggerType: ProgressTriggerType;
  triggerValue: number | string;
  unlockType: ProgressUnlockType;
  unlockValue: string;
  icon?: string;
  unlocked: boolean;
  dayUnlocked?: number;
  notification: string;
}

/**
 * Feature flag interface for tracking unlocked game features
 */
export interface FeatureFlag {
  id: string;
  name: string;
  enabled: boolean;
  dayUnlocked?: number;
}

/**
 * Manager for game progression, story, and feature unlocks
 */
export default class ProgressionManager {
  private eventBus: EventEmitter<GameEvents> | null = null;
  private progressMilestones: Record<string, ProgressMilestone> = {};
  private featureFlags: Record<string, FeatureFlag> = {};

  /**
   * Connect the ProgressionManager to the event bus
   */
  setEventBus(eventBus: EventEmitter<GameEvents>): void {
    this.eventBus = eventBus;
  }

  /**
   * Initialize progression-related state for a new game or when loading a saved game
   */
  initializeProgressionState(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Initialize progression if it doesn't exist
    if (!newState.progression) {
      newState.progression = {
        milestones: {},
        features: {}
      };
      
      // Define progression milestones
      this.defineProgressMilestones();
      
      // Define feature flags
      this.defineFeatureFlags();
      
      // Copy milestone definitions to state
      for (const [id, milestone] of Object.entries(this.progressMilestones)) {
        newState.progression.milestones[id] = {
          ...milestone,
          unlocked: false
        };
      }
      
      // Copy feature flags to state
      for (const [id, feature] of Object.entries(this.featureFlags)) {
        newState.progression.features[id] = {
          ...feature,
          enabled: feature.id === "basic_game" // Only enable basic game features at start
        };
      }
    }
    
    return newState;
  }

  /**
   * Define all progression milestones
   */
  private defineProgressMilestones(): void {
    // Money-based milestones
    this.addMilestone({
      id: "first_profit",
      name: "First Profit",
      description: "Earn your first significant profit",
      triggerType: ProgressTriggerType.MONEY,
      triggerValue: 10000,
      unlockType: ProgressUnlockType.STORY,
      unlockValue: "first_profit_story",
      notification: "You've earned your first significant profit! Keep growing your business."
    });

    this.addMilestone({
      id: "business_expansion",
      name: "Business Expansion",
      description: "Save enough money to consider expanding your business",
      triggerType: ProgressTriggerType.MONEY,
      triggerValue: 50000,
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "location_expansion",
      notification: "You now have enough capital to expand! Check out new locations for your business."
    });

    this.addMilestone({
      id: "franchise_potential",
      name: "Franchise Potential",
      description: "Your business is successful enough to consider franchising",
      triggerType: ProgressTriggerType.MONEY,
      triggerValue: 500000,
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "franchise",
      notification: "Your bakso business is famous enough to start franchising!"
    });

    // Day-based milestones
    this.addMilestone({
      id: "week_survival",
      name: "First Week Survived",
      description: "Keep your business running for a week",
      triggerType: ProgressTriggerType.DAY,
      triggerValue: 7,
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "employee_hiring",
      notification: "Congratulations on surviving your first week! You can now hire employees."
    });

    this.addMilestone({
      id: "month_survival",
      name: "First Month Survived",
      description: "Keep your business running for a month",
      triggerType: ProgressTriggerType.DAY,
      triggerValue: 30,
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "marketing",
      notification: "You've survived your first month! Marketing options are now available."
    });

    // Reputation-based milestones
    this.addMilestone({
      id: "reputation_3",
      name: "Reputation 3.0",
      description: "Reach a reputation level of 3.0",
      triggerType: ProgressTriggerType.REPUTATION,
      triggerValue: 3.0,
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "special_recipes",
      notification: "Your reputation has reached 3.0! Special recipes are now available."
    });

    this.addMilestone({
      id: "reputation_4",
      name: "Reputation 4.0",
      description: "Reach a reputation level of 4.0",
      triggerType: ProgressTriggerType.REPUTATION,
      triggerValue: 4.0,
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "franchising",
      notification: "Your reputation has reached 4.0! You can now start franchising."
    });

    // Customer count-based milestones
    this.addMilestone({
      id: "serve_100_customers",
      name: "Serve 100 Customers",
      description: "Serve 100 customers",
      triggerType: ProgressTriggerType.CUSTOMER_COUNT,
      triggerValue: 100,
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "better_ingredients",
      notification: "You've served 100 customers! Better ingredients are now available."
    });

    this.addMilestone({
      id: "serve_500_customers",
      name: "Serve 500 Customers",
      description: "Serve 500 customers",
      triggerType: ProgressTriggerType.CUSTOMER_COUNT,
      triggerValue: 500,
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "premium_recipes",
      notification: "You've served 500 customers! Premium recipes are now available."
    });

    // Sales-based milestones
    this.addMilestone({
      id: "first_sale",
      name: "First Sale",
      description: "Make your first sale",
      triggerType: ProgressTriggerType.SALES,
      triggerValue: 1,
      unlockType: ProgressUnlockType.STORY,
      unlockValue: "first_sale_story",
      notification: "Congratulations on making your first sale! Keep it up."
    });

    this.addMilestone({
      id: "100_sales",
      name: "100 Sales",
      description: "Make 100 sales",
      triggerType: ProgressTriggerType.SALES,
      triggerValue: 100,
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "equipment_upgrades",
      notification: "You've made 100 sales! Equipment upgrades are now available."
    });

    // Recipe quality-based milestones
    this.addMilestone({
      id: "recipe_quality_3",
      name: "Recipe Quality 3.0",
      description: "Achieve a recipe quality of 3.0",
      triggerType: ProgressTriggerType.RECIPE_QUALITY,
      triggerValue: 3.0,
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "advanced_cooking",
      notification: "Your recipe quality has reached 3.0! Advanced cooking techniques are now available."
    });

    this.addMilestone({
      id: "recipe_quality_4",
      name: "Recipe Quality 4.0",
      description: "Achieve a recipe quality of 4.0",
      triggerType: ProgressTriggerType.RECIPE_QUALITY,
      triggerValue: 4.0,
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "gourmet_recipes",
      notification: "Your recipe quality has reached 4.0! Gourmet recipes are now available."
    });

    // Staff count-based milestones
    this.addMilestone({
      id: "hire_first_staff",
      name: "Hire First Staff",
      description: "Hire your first staff member",
      triggerType: ProgressTriggerType.STAFF_COUNT,
      triggerValue: 1,
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "staff_management",
      notification: "You've hired your first staff member! Staff management options are now available."
    });

    this.addMilestone({
      id: "hire_5_staff",
      name: "Hire 5 Staff",
      description: "Hire 5 staff members",
      triggerType: ProgressTriggerType.STAFF_COUNT,
      triggerValue: 5,
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "staff_training",
      notification: "You've hired 5 staff members! Staff training options are now available."
    });

    // Achievement-based milestones
    this.addMilestone({
      id: "first_achievement",
      name: "First Achievement",
      description: "Unlock your first achievement",
      triggerType: ProgressTriggerType.ACHIEVEMENT,
      triggerValue: "first_achievement",
      unlockType: ProgressUnlockType.STORY,
      unlockValue: "first_achievement_story",
      notification: "Congratulations on unlocking your first achievement! Keep going."
    });

    this.addMilestone({
      id: "10_achievements",
      name: "10 Achievements",
      description: "Unlock 10 achievements",
      triggerType: ProgressTriggerType.ACHIEVEMENT,
      triggerValue: "10_achievements",
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "achievement_rewards",
      notification: "You've unlocked 10 achievements! Achievement rewards are now available."
    });

    // Location-based milestones
    this.addMilestone({
      id: "first_location",
      name: "First Location",
      description: "Open your first location",
      triggerType: ProgressTriggerType.LOCATION,
      triggerValue: "first_location",
      unlockType: ProgressUnlockType.STORY,
      unlockValue: "first_location_story",
      notification: "Congratulations on opening your first location! Keep expanding."
    });

    this.addMilestone({
      id: "5_locations",
      name: "5 Locations",
      description: "Open 5 locations",
      triggerType: ProgressTriggerType.LOCATION,
      triggerValue: "5_locations",
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "location_management",
      notification: "You've opened 5 locations! Location management options are now available."
    });

    // Research-based milestones
    this.addMilestone({
      id: "first_research",
      name: "First Research",
      description: "Complete your first research project",
      triggerType: ProgressTriggerType.RESEARCH,
      triggerValue: "first_research",
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "research_lab",
      notification: "Congratulations on completing your first research project! The research lab is now available."
    });

    this.addMilestone({
      id: "5_research_projects",
      name: "5 Research Projects",
      description: "Complete 5 research projects",
      triggerType: ProgressTriggerType.RESEARCH,
      triggerValue: "5_research_projects",
      unlockType: ProgressUnlockType.FEATURE,
      unlockValue: "advanced_research",
      notification: "You've completed 5 research projects! Advanced research options are now available."
    });
  }

  /**
   * Add a milestone to the progress milestones
   * @param milestone Progress milestone to add
   */
  private addMilestone(milestone: ProgressMilestone): void {
    this.progressMilestones[milestone.id] = milestone;
  }

  /**
   * Define all feature flags
   */
  private defineFeatureFlags(): void {
    this.addFeatureFlag({
      id: "basic_game",
      name: "Basic Game",
      enabled: true
    });

    this.addFeatureFlag({
      id: "location_expansion",
      name: "Location Expansion",
      enabled: false
    });

    this.addFeatureFlag({
      id: "franchise",
      name: "Franchise",
      enabled: false
    });

    this.addFeatureFlag({
      id: "employee_hiring",
      name: "Employee Hiring",
      enabled: false
    });

    this.addFeatureFlag({
      id: "marketing",
      name: "Marketing",
      enabled: false
    });

    this.addFeatureFlag({
      id: "special_recipes",
      name: "Special Recipes",
      enabled: false
    });

    this.addFeatureFlag({
      id: "better_ingredients",
      name: "Better Ingredients",
      enabled: false
    });

    this.addFeatureFlag({
      id: "premium_recipes",
      name: "Premium Recipes",
      enabled: false
    });

    this.addFeatureFlag({
      id: "equipment_upgrades",
      name: "Equipment Upgrades",
      enabled: false
    });

    this.addFeatureFlag({
      id: "advanced_cooking",
      name: "Advanced Cooking",
      enabled: false
    });

    this.addFeatureFlag({
      id: "gourmet_recipes",
      name: "Gourmet Recipes",
      enabled: false
    });

    this.addFeatureFlag({
      id: "staff_management",
      name: "Staff Management",
      enabled: false
    });

    this.addFeatureFlag({
      id: "staff_training",
      name: "Staff Training",
      enabled: false
    });

    this.addFeatureFlag({
      id: "achievement_rewards",
      name: "Achievement Rewards",
      enabled: false
    });

    this.addFeatureFlag({
      id: "location_management",
      name: "Location Management",
      enabled: false
    });

    this.addFeatureFlag({
      id: "research_lab",
      name: "Research Lab",
      enabled: false
    });

    this.addFeatureFlag({
      id: "advanced_research",
      name: "Advanced Research",
      enabled: false
    });
  }

  /**
   * Add a feature flag to the feature flags
   * @param featureFlag Feature flag to add
   */
  private addFeatureFlag(featureFlag: FeatureFlag): void {
    this.featureFlags[featureFlag.id] = featureFlag;
  }

  /**
   * Get the next suggested goal for the player based on current progress
   * @param state Current game state
   */
  getNextGoal(state: GameState): { description: string, reward: string } {
    // Goals are based on what the player hasn't achieved yet
    
    // Check if franchising is unlocked
    if (!this.isFeatureUnlocked(state, "franchising")) {
      return {
        description: "Reach reputation level 4.0 and own at least one location",
        reward: "Unlock franchising to expand your business"
      }
    }
    
    // Check if multiple locations are unlocked
    if (!this.isFeatureUnlocked(state, "multiple_locations")) {
      return {
        description: "Reach day 10 and have at least Rp 200,000 profit",
        reward: "Unlock ability to operate multiple locations"
      }
    }
    
    // Check if special recipes are unlocked
    if (!this.isFeatureUnlocked(state, "special_recipes")) {
      return {
        description: "Serve 100 customers and reach reputation 3.0",
        reward: "Unlock special recipes for your menu"
      }
    }
    
    // Default goal (for advanced players)
    return {
      description: "Build a bakso empire with franchises across the city",
      reward: "Become the bakso tycoon legend"
    }
  }

  /**
   * Check the condition for a specific achievement
   * @param achievementId ID of the achievement
   * @param state Current game state
   */
  private checkAchievementCondition(achievementId: string, state: GameState): boolean {
    switch (achievementId) {
      case "first_day":
        // Achieved automatically on day 1
        return true
        
      case "first_sale":
        // Check if player has made at least one sale
        return state.totalSales >= 1
        
      case "popular_vendor":
        // Check if player has served 50 customers
        return state.customersServed >= 50
        
      case "bakso_master":
        // Check if player has reached reputation 4.0
        return state.reputation >= 4.0
        
      case "first_location":
        // Check if player owns at least one location
        return Object.values(state.locations || {}).some(loc => loc.owned)
        
      case "money_maker":
        // Check if player has reached 1,000,000 money
        return state.money >= 1000000
        
      case "franchise_owner":
        // Check if player has at least one franchise
        return (state.franchiseCount || 0) >= 1
        
      case "bakso_empire":
        // Check if player has at least 5 locations (owned + franchises)
        const ownedLocations = Object.values(state.locations || {}).filter(loc => loc.owned).length
        return (ownedLocations + (state.franchiseCount || 0)) >= 5
        
      case "customer_favorite":
        // Check if player has reached max reputation (5.0)
        return state.reputation >= 5.0
        
      case "menu_master":
        // Check if player has unlocked all recipes
        const availableRecipes = Object.values(state.recipes).filter(recipe => recipe.isAvailable).length
        return availableRecipes >= Object.keys(state.recipes).length
        
      default:
        return false
    }
  }

  /**
   * Get the default set of achievements
   */
  private getDefaultAchievements(): Record<string, Achievement> {
    return {
      "first_day": {
        id: "first_day",
        name: "First Day",
        description: "Complete your first day as a bakso vendor",
        achieved: false,
        reward: {
          money: 10000
        }
      },
      "first_sale": {
        id: "first_sale",
        name: "First Sale",
        description: "Make your first bakso sale",
        achieved: false,
        reward: {
          money: 5000
        }
      },
      "popular_vendor": {
        id: "popular_vendor",
        name: "Popular Vendor",
        description: "Serve 50 customers",
        achieved: false,
        reward: {
          reputation: 0.2,
          unlocks: ["better_ingredients"]
        }
      },
      "bakso_master": {
        id: "bakso_master",
        name: "Bakso Master",
        description: "Reach reputation 4.0",
        achieved: false,
        reward: {
          unlocks: ["premium_recipes"]
        }
      },
      "first_location": {
        id: "first_location",
        name: "Property Owner",
        description: "Buy your first location",
        achieved: false,
        reward: {
          reputation: 0.3,
          unlocks: ["equipment_upgrades"]
        }
      },
      "money_maker": {
        id: "money_maker",
        name: "Money Maker",
        description: "Have 1,000,000 Rupiah in cash",
        achieved: false,
        reward: {
          unlocks: ["banking"]
        }
      },
      "franchise_owner": {
        id: "franchise_owner",
        name: "Franchise Owner",
        description: "Open your first franchise location",
        achieved: false,
        reward: {
          reputation: 0.5
        }
      },
      "bakso_empire": {
        id: "bakso_empire",
        name: "Bakso Empire",
        description: "Have 5 locations (owned + franchises)",
        achieved: false,
        reward: {
          money: 1000000,
          unlocks: ["celebrity_status"]
        }
      },
      "customer_favorite": {
        id: "customer_favorite",
        name: "Customer Favorite",
        description: "Reach maximum reputation (5.0)",
        achieved: false,
        reward: {
          money: 500000
        }
      },
      "menu_master": {
        id: "menu_master",
        name: "Menu Master",
        description: "Have all recipes available on your menu",
        achieved: false,
        reward: {
          reputation: 0.5,
          unlocks: ["secret_recipe"]
        }
      }
    }
  }

  /**
   * Check for progression milestones that should be unlocked based on current game state
   */
  checkProgressionMilestones(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Check each milestone
    const newlyUnlocked: ProgressMilestone[] = [];
    
    for (const [id, milestone] of Object.entries(newState.progression.milestones)) {
      // Skip already unlocked milestones
      if (milestone.unlocked) {
        continue;
      }
      
      // Check if milestone conditions are met
      const isUnlocked = this.checkMilestoneCondition(newState, milestone);
      
      if (isUnlocked) {
        // Mark as unlocked
        milestone.unlocked = true;
        milestone.dayUnlocked = newState.day;
        
        // Track for event emission
        newlyUnlocked.push({...milestone});
        
        // Apply milestone unlock effects
        this.applyMilestoneUnlock(newState, milestone);
      }
    }
    
    // Emit events for unlocked milestones
    if (this.eventBus) {
      for (const milestone of newlyUnlocked) {
        this.eventBus.emit("progression:milestone:unlocked", {
          milestone,
          notification: milestone.notification
        });
      }
    }
    
    return newState;
  }

  /**
   * Check if a milestone's conditions are met
   */
  private checkMilestoneCondition(state: GameState, milestone: ProgressMilestone): boolean {
    switch (milestone.triggerType) {
      case ProgressTriggerType.MONEY:
        return state.money >= Number(milestone.triggerValue);
        
      case ProgressTriggerType.DAY:
        return state.day >= Number(milestone.triggerValue);
        
      case ProgressTriggerType.REPUTATION:
        return state.reputation >= Number(milestone.triggerValue);
        
      case ProgressTriggerType.CUSTOMER_COUNT:
        return (state.customersServed || 0) >= Number(milestone.triggerValue);
        
      case ProgressTriggerType.SALES:
        return (state.totalSales || 0) >= Number(milestone.triggerValue);
        
      case ProgressTriggerType.RECIPE_QUALITY:
        return (state.averageQuality || 0) >= Number(milestone.triggerValue);
        
      case ProgressTriggerType.STAFF_COUNT:
        return Object.keys(state.staff?.employees || {}).length >= Number(milestone.triggerValue);
        
      case ProgressTriggerType.ACHIEVEMENT:
        return Object.values(state.achievements || {})
          .filter(a => a.unlocked).length >= Number(milestone.triggerValue);
          
      case ProgressTriggerType.LOCATION:
        return Object.values(state.locations || {})
          .filter(l => l.owned).length >= Number(milestone.triggerValue);
          
      case ProgressTriggerType.RESEARCH:
        return Object.keys(state.research?.completed || {}).length >= Number(milestone.triggerValue);
        
      default:
        return false;
    }
  }

  /**
   * Apply the effects of unlocking a milestone
   */
  private applyMilestoneUnlock(state: GameState, milestone: ProgressMilestone): void {
    switch (milestone.unlockType) {
      case ProgressUnlockType.FEATURE:
        // Enable the feature flag
        if (state.progression.features[milestone.unlockValue]) {
          state.progression.features[milestone.unlockValue].enabled = true;
          state.progression.features[milestone.unlockValue].dayUnlocked = state.day;
        }
        break;
        
      case ProgressUnlockType.LOCATION:
        // Mark location type as available
        if (!state.availableLocationTypes) {
          state.availableLocationTypes = [];
        }
        if (!state.availableLocationTypes.includes(milestone.unlockValue)) {
          state.availableLocationTypes.push(milestone.unlockValue);
        }
        break;
        
      case ProgressUnlockType.RECIPE:
        // Unlock recipe
        if (!state.unlockedRecipes) {
          state.unlockedRecipes = [];
        }
        if (!state.unlockedRecipes.includes(milestone.unlockValue)) {
          state.unlockedRecipes.push(milestone.unlockValue);
        }
        break;
        
      case ProgressUnlockType.EQUIPMENT:
        // Unlock equipment
        if (!state.unlockedEquipment) {
          state.unlockedEquipment = [];
        }
        if (!state.unlockedEquipment.includes(milestone.unlockValue)) {
          state.unlockedEquipment.push(milestone.unlockValue);
        }
        break;
        
      case ProgressUnlockType.STORY:
        // Add story event
        if (!state.storyEvents) {
          state.storyEvents = [];
        }
        state.storyEvents.push({
          id: milestone.unlockValue,
          day: state.day,
          read: false
        });
        break;
        
      case ProgressUnlockType.FRANCHISE:
        // Enable franchise feature
        if (state.progression.features["franchise"]) {
          state.progression.features["franchise"].enabled = true;
          state.progression.features["franchise"].dayUnlocked = state.day;
        }
        break;
    }
  }

  /**
   * Check if a feature is enabled
   */
  isFeatureEnabled(state: GameState, featureId: string): boolean {
    return !!state.progression?.features[featureId]?.enabled;
  }

  /**
   * Get all milestones
   */
  getAllMilestones(): ProgressMilestone[] {
    return Object.values(this.progressMilestones);
  }

  /**
   * Get all feature flags
   */
  getAllFeatureFlags(): FeatureFlag[] {
    return Object.values(this.featureFlags);
  }

  /**
   * Get unlocked milestones
   */
  getUnlockedMilestones(state: GameState): ProgressMilestone[] {
    if (!state.progression?.milestones) return [];
    
    return Object.values(state.progression.milestones)
      .filter(milestone => milestone.unlocked);
  }

  /**
   * Get next milestones that are close to being unlocked
   */
  getNextMilestones(state: GameState, count: number = 3): {
    milestone: ProgressMilestone;
    progress: number;
  }[] {
    if (!state.progression?.milestones) return [];
    
    const lockedMilestones = Object.values(state.progression.milestones)
      .filter(milestone => !milestone.unlocked);
      
    // Calculate progress for each milestone
    const milestonesWithProgress = lockedMilestones.map(milestone => {
      const progress = this.calculateMilestoneProgress(state, milestone);
      return { milestone, progress };
    });
    
    // Sort by progress (highest first) and take the requested count
    return milestonesWithProgress
      .sort((a, b) => b.progress - a.progress)
      .slice(0, count);
  }

  /**
   * Calculate progress percentage for a milestone
   */
  private calculateMilestoneProgress(state: GameState, milestone: ProgressMilestone): number {
    let currentValue = 0;
    let targetValue = Number(milestone.triggerValue);
    
    switch (milestone.triggerType) {
      case ProgressTriggerType.MONEY:
        currentValue = state.money;
        break;
        
      case ProgressTriggerType.DAY:
        currentValue = state.day;
        break;
        
      case ProgressTriggerType.REPUTATION:
        currentValue = state.reputation;
        break;
        
      case ProgressTriggerType.CUSTOMER_COUNT:
        currentValue = state.customersServed || 0;
        break;
        
      case ProgressTriggerType.SALES:
        currentValue = state.totalSales || 0;
        break;
        
      case ProgressTriggerType.RECIPE_QUALITY:
        currentValue = state.averageQuality || 0;
        break;
        
      case ProgressTriggerType.STAFF_COUNT:
        currentValue = Object.keys(state.staff?.employees || {}).length;
        break;
        
      case ProgressTriggerType.ACHIEVEMENT:
        currentValue = Object.values(state.achievements || {})
          .filter(a => a.unlocked).length;
        break;
          
      case ProgressTriggerType.LOCATION:
        currentValue = Object.values(state.locations || {})
          .filter(l => l.owned).length;
        break;
          
      case ProgressTriggerType.RESEARCH:
        currentValue = Object.keys(state.research?.completed || {}).length;
        break;
    }
    
    // Calculate progress percentage (capped at 100%)
    return Math.min(100, Math.round((currentValue / targetValue) * 100));
  }

  /**
   * Get a list of recently unlocked features as notifications to show to the player
   */
  getRecentUnlocks(state: GameState, daysToCheck: number = 3): {
    id: string;
    name: string;
    type: string;
    dayUnlocked: number;
  }[] {
    const recentUnlocks = [];
    
    // Check for recently unlocked features
    if (state.progression?.features) {
      for (const [id, feature] of Object.entries(state.progression.features)) {
        // Skip base features or those without an unlock date
        if (id === "basic_game" || !feature.dayUnlocked) continue;
        
        // Check if this was recently unlocked
        if (state.day - feature.dayUnlocked <= daysToCheck) {
          recentUnlocks.push({
            id,
            name: feature.name,
            type: "feature",
            dayUnlocked: feature.dayUnlocked
          });
        }
      }
    }
    
    // Check for recently unlocked milestones
    if (state.progression?.milestones) {
      for (const milestone of Object.values(state.progression.milestones)) {
        // Skip milestones without an unlock date
        if (!milestone.unlocked || !milestone.dayUnlocked) continue;
        
        // Check if this was recently unlocked
        if (state.day - milestone.dayUnlocked <= daysToCheck) {
          recentUnlocks.push({
            id: milestone.id,
            name: milestone.name,
            type: "milestone",
            dayUnlocked: milestone.dayUnlocked
          });
        }
      }
    }
    
    // Sort by most recently unlocked
    return recentUnlocks.sort((a, b) => b.dayUnlocked - a.dayUnlocked);
  }
}