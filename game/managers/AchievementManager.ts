import { EventEmitter } from "../events/EventEmitter";
import type { GameEvents } from "../events/GameEvents";
import type { GameState } from "../types";

/**
 * Achievement difficulty levels
 */
export enum AchievementDifficulty {
  EASY = "easy",
  MEDIUM = "medium",
  HARD = "hard",
  EXPERT = "expert"
}

/**
 * Achievement categories
 */
export enum AchievementCategory {
  SALES = "sales",
  CUSTOMERS = "customers",
  QUALITY = "quality",
  FINANCE = "finance",
  STAFF = "staff",
  FRANCHISE = "franchise",
  SPECIAL = "special"
}

/**
 * Achievement interface
 */
export interface Achievement {
  id: string;
  name: string;
  description: string;
  difficulty: AchievementDifficulty;
  category: AchievementCategory;
  thresholds: number[];
  currentLevel: number;
  maxLevel: number;
  unlocked: boolean;
  date?: number; // Day when unlocked
  checkCondition: (state: GameState) => number; // Returns current progress value
  rewardValues: number[]; // Reward money for each level
  icon?: string;
  hidden?: boolean;
}

/**
 * Achievement progress interface
 */
export interface AchievementProgress {
  id: string;
  currentValue: number;
  currentLevel: number;
  maxLevel: number;
  percentage: number;
}

/**
 * Manager for game achievements and progression
 */
export default class AchievementManager {
  private eventBus: EventEmitter<GameEvents> | null = null;
  private achievements: Record<string, Achievement> = {};

  /**
   * Connect the AchievementManager to the event bus
   */
  setEventBus(eventBus: EventEmitter<GameEvents>): void {
    this.eventBus = eventBus;
  }

  /**
   * Initialize achievement-related state for a new game or when loading a saved game
   */
  initializeAchievementState(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Initialize achievements if they don't exist
    if (!newState.achievements) {
      newState.achievements = {};

      // Define all achievements
      this.defineAchievements();
    }
    
    return newState;
  }

  /**
   * Define all achievements available in the game
   */
  private defineAchievements(): void {
    // Sales achievements
    this.createAchievement({
      id: "total_sales",
      name: "Sales Champion",
      description: "Reach total sales milestones",
      difficulty: AchievementDifficulty.MEDIUM,
      category: AchievementCategory.SALES,
      thresholds: [50, 200, 500, 1000, 5000],
      maxLevel: 5,
      checkCondition: (state) => state.totalSales || 0,
      rewardValues: [5000, 10000, 25000, 50000, 100000]
    });

    this.createAchievement({
      id: "daily_sales",
      name: "Busy Day",
      description: "Sell a certain number of bakso in one day",
      difficulty: AchievementDifficulty.EASY,
      category: AchievementCategory.SALES,
      thresholds: [10, 25, 50, 100],
      maxLevel: 4,
      checkCondition: (state) => state.dailyStats?.sales || 0,
      rewardValues: [2000, 5000, 15000, 30000]
    });

    // Customer achievements
    this.createAchievement({
      id: "customers_served",
      name: "Customer Service",
      description: "Serve a total number of customers",
      difficulty: AchievementDifficulty.EASY,
      category: AchievementCategory.CUSTOMERS,
      thresholds: [100, 500, 1000, 5000, 10000],
      maxLevel: 5,
      checkCondition: (state) => state.customersServed || 0,
      rewardValues: [5000, 15000, 30000, 75000, 150000]
    });

    this.createAchievement({
      id: "reputation",
      name: "Famous Chef",
      description: "Reach reputation milestones",
      difficulty: AchievementDifficulty.MEDIUM,
      category: AchievementCategory.CUSTOMERS,
      thresholds: [2, 3, 4, 4.5, 5],
      maxLevel: 5,
      checkCondition: (state) => state.reputation || 0,
      rewardValues: [10000, 25000, 50000, 75000, 100000]
    });

    // Quality achievements
    this.createAchievement({
      id: "recipe_quality",
      name: "Master Chef",
      description: "Serve bakso with consistently high quality",
      difficulty: AchievementDifficulty.HARD,
      category: AchievementCategory.QUALITY,
      thresholds: [3, 4, 4.5, 4.8, 5],
      maxLevel: 5,
      checkCondition: (state) => {
        // This would need a way to track average recipe quality
        return state.averageQuality || 0;
      },
      rewardValues: [10000, 20000, 30000, 50000, 100000]
    });

    // Finance achievements
    this.createAchievement({
      id: "money_earned",
      name: "Money Maker",
      description: "Accumulate total profits",
      difficulty: AchievementDifficulty.MEDIUM,
      category: AchievementCategory.FINANCE,
      thresholds: [100000, 500000, 1000000, 5000000, 10000000],
      maxLevel: 5,
      checkCondition: (state) => state.totalProfit || 0,
      rewardValues: [10000, 25000, 50000, 100000, 250000]
    });

    // Staff achievements
    this.createAchievement({
      id: "staff_hired",
      name: "Job Creator",
      description: "Hire employees for your business",
      difficulty: AchievementDifficulty.EASY,
      category: AchievementCategory.STAFF,
      thresholds: [1, 3, 5, 10, 20],
      maxLevel: 5,
      checkCondition: (state) => {
        return state.staff && state.staff.employees 
          ? Object.keys(state.staff.employees).length 
          : 0;
      },
      rewardValues: [5000, 10000, 20000, 40000, 80000]
    });

    // Franchise achievements
    this.createAchievement({
      id: "franchises_opened",
      name: "Franchise King",
      description: "Open franchise locations",
      difficulty: AchievementDifficulty.HARD,
      category: AchievementCategory.FRANCHISE,
      thresholds: [1, 3, 5, 10, 20],
      maxLevel: 5,
      checkCondition: (state) => state.franchiseCount || 0,
      rewardValues: [50000, 100000, 200000, 400000, 1000000],
      hidden: true // Hidden until franchising is unlocked
    });

    // Special achievements
    this.createAchievement({
      id: "perfect_day",
      name: "Perfect Day",
      description: "No unsatisfied customers in an entire day with at least 30 customers",
      difficulty: AchievementDifficulty.EXPERT,
      category: AchievementCategory.SPECIAL,
      thresholds: [1, 3, 5, 10],
      maxLevel: 4,
      checkCondition: (state) => state.perfectDays || 0,
      rewardValues: [20000, 50000, 100000, 200000],
    });

    // Location achievements
    this.createAchievement({
      id: "location_unlocks",
      name: "Real Estate Tycoon",
      description: "Own multiple location types",
      difficulty: AchievementDifficulty.MEDIUM,
      category: AchievementCategory.FINANCE,
      thresholds: [1, 2, 3, 4, 5],
      maxLevel: 5,
      checkCondition: (state) => {
        return state.locations 
          ? Object.values(state.locations).filter(loc => loc.owned).length 
          : 0;
      },
      rewardValues: [10000, 25000, 50000, 100000, 200000]
    });
  }

  /**
   * Create a new achievement
   */
  private createAchievement(achievement: Partial<Achievement>): void {
    if (!achievement.id) return;

    this.achievements[achievement.id] = {
      ...achievement,
      currentLevel: 0,
      unlocked: false,
      date: undefined,
      checkCondition: achievement.checkCondition || ((state) => 0),
      thresholds: achievement.thresholds || [1],
      rewardValues: achievement.rewardValues || [1000],
      maxLevel: achievement.maxLevel || 1
    } as Achievement;
  }

  /**
   * Check and update achievements based on current game state
   */
  checkAchievements(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Ensure achievements object exists
    if (!newState.achievements) {
      newState.achievements = {};
    }
    
    // Add any missing achievements
    for (const [id, achievement] of Object.entries(this.achievements)) {
      if (!newState.achievements[id]) {
        newState.achievements[id] = {
          ...achievement,
          currentLevel: 0,
          unlocked: false
        };
      }
    }
    
    // Check each achievement
    const newlyUnlocked: Achievement[] = [];
    const leveledUp: {achievement: Achievement, prevLevel: number, newLevel: number}[] = [];
    
    for (const [id, achievement] of Object.entries(this.achievements)) {
      // Skip already fully unlocked achievements
      if (newState.achievements[id].currentLevel >= achievement.maxLevel) {
        continue;
      }
      
      // Get current value for this achievement
      const currentValue = achievement.checkCondition(newState);
      
      // Check if any new level has been reached
      const currentAchievement = newState.achievements[id];
      const currentLevel = currentAchievement.currentLevel;
      let newLevel = currentLevel;
      
      for (let level = currentLevel; level < achievement.thresholds.length; level++) {
        if (currentValue >= achievement.thresholds[level]) {
          newLevel = level + 1;
        } else {
          break;
        }
      }
      
      // Update achievement if level has changed
      if (newLevel > currentLevel) {
        const wasUnlocked = currentAchievement.unlocked;
        
        // Update achievement data
        currentAchievement.currentLevel = newLevel;
        currentAchievement.unlocked = true;
        currentAchievement.date = newState.day;
        
        // Track for event emission
        if (!wasUnlocked) {
          newlyUnlocked.push({...currentAchievement});
        }
        
        leveledUp.push({
          achievement: {...currentAchievement},
          prevLevel: currentLevel,
          newLevel
        });
        
        // Apply rewards
        for (let i = currentLevel; i < newLevel; i++) {
          if (i < achievement.rewardValues.length) {
            newState.money += achievement.rewardValues[i];
            
            if (this.eventBus) {
              this.eventBus.emit("achievement:reward", {
                achievementId: id,
                level: i + 1,
                rewardAmount: achievement.rewardValues[i]
              });
            }
          }
        }
      }
    }
    
    // Emit events for unlocked achievements
    if (this.eventBus) {
      // New unlocks
      for (const achievement of newlyUnlocked) {
        this.eventBus.emit("achievement:unlocked", { achievement });
      }
      
      // Level ups
      for (const {achievement, prevLevel, newLevel} of leveledUp) {
        this.eventBus.emit("achievement:leveled", { 
          achievement,
          prevLevel,
          newLevel
        });
      }
    }
    
    return newState;
  }

  /**
   * Get all achievements
   */
  getAllAchievements(): Achievement[] {
    return Object.values(this.achievements);
  }

  /**
   * Get achievement by ID
   */
  getAchievement(id: string): Achievement | undefined {
    return this.achievements[id];
  }

  /**
   * Get all achievements by category
   */
  getAchievementsByCategory(category: AchievementCategory): Achievement[] {
    return Object.values(this.achievements).filter(
      achievement => achievement.category === category
    );
  }

  /**
   * Get achievement progress
   */
  getAchievementProgress(state: GameState, achievementId: string): AchievementProgress | null {
    const achievement = this.achievements[achievementId];
    if (!achievement) return null;
    
    const currentValue = achievement.checkCondition(state);
    const currentLevel = state.achievements?.[achievementId]?.currentLevel || 0;
    const maxLevel = achievement.maxLevel;
    
    let percentage = 0;
    if (currentLevel < maxLevel) {
      const nextThreshold = achievement.thresholds[currentLevel];
      const prevThreshold = currentLevel > 0 ? achievement.thresholds[currentLevel - 1] : 0;
      const range = nextThreshold - prevThreshold;
      percentage = Math.min(100, Math.round(((currentValue - prevThreshold) / range) * 100));
    } else {
      percentage = 100;
    }
    
    return {
      id: achievementId,
      currentValue,
      currentLevel,
      maxLevel,
      percentage
    };
  }
}