import { EventEmitter } from "../events/EventEmitter";
import type { GameEvents } from "../events/GameEvents";
import type { GameState } from "../types";

/**
 * Research category types
 */
export enum ResearchCategory {
  RECIPES = "recipes",
  PROCESSES = "processes",
  INGREDIENTS = "ingredients",
  EQUIPMENT = "equipment",
  MARKETING = "marketing"
}

/**
 * Research item interface
 */
export interface ResearchItem {
  id: string;
  name: string;
  description: string;
  category: ResearchCategory;
  cost: number;
  timeToComplete: number; // In days
  icon?: string;
  requiredResearch: string[]; // IDs of research items required
  unlocks: string[]; // IDs of items unlocked (recipes, ingredients, etc.)
  bonuses: {
    qualityBonus?: number;
    efficiencyBonus?: number;
    customerBonus?: number;
    reputationBonus?: number;
    profitBonus?: number;
  };
}

/**
 * Research progress interface
 */
export interface ResearchProgress {
  id: string;
  progress: number; // 0-100%
  started: boolean;
  completed: boolean;
  dayStarted?: number;
  dayCompleted?: number;
}

/**
 * Manager for all research and recipe development
 */
export default class ResearchManager {
  private eventBus: EventEmitter<GameEvents> | null = null;
  private researchItems: Record<string, ResearchItem> = {};
  private activeResearch: string | null = null;

  /**
   * Connect the ResearchManager to the event bus
   */
  setEventBus(eventBus: EventEmitter<GameEvents>): void {
    this.eventBus = eventBus;
  }

  /**
   * Initialize research-related state for a new game or when loading a saved game
   */
  initializeResearchState(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Initialize research if it doesn't exist
    if (!newState.research) {
      newState.research = {
        available: {},
        completed: {},
        activeResearch: null
      };
      
      // Define all research items
      this.defineResearchItems();
      
      // Add initial available research items
      this.addInitialResearch(newState);
    }
    
    return newState;
  }

  /**
   * Define all research items available in the game
   */
  private defineResearchItems(): void {
    // Basic recipe improvements
    this.addResearchItem({
      id: "improved_broth",
      name: "Improved Broth Recipe",
      description: "Research a better way to prepare the bakso broth for more flavor.",
      category: ResearchCategory.RECIPES,
      cost: 5000,
      timeToComplete: 2,
      requiredResearch: [],
      unlocks: ["better_broth_recipe"],
      bonuses: { qualityBonus: 0.1, reputationBonus: 0.05 }
    });

    this.addResearchItem({
      id: "meat_blending_technique",
      name: "Meat Blending Technique",
      description: "Develop a special meat blending technique for better texture.",
      category: ResearchCategory.PROCESSES,
      cost: 8000,
      timeToComplete: 3,
      requiredResearch: [],
      unlocks: ["meat_blending_process"],
      bonuses: { qualityBonus: 0.15 }
    });

    // Advanced recipes
    this.addResearchItem({
      id: "special_bakso",
      name: "Special Bakso Recipe",
      description: "Research a special bakso recipe with unique ingredients.",
      category: ResearchCategory.RECIPES,
      cost: 15000,
      timeToComplete: 4,
      requiredResearch: ["improved_broth", "meat_blending_technique"],
      unlocks: ["special_bakso_recipe"],
      bonuses: { qualityBonus: 0.2, profitBonus: 0.1 }
    });

    this.addResearchItem({
      id: "super_bakso",
      name: "Super Bakso Recipe",
      description: "Develop the legendary Super Bakso recipe with premium ingredients.",
      category: ResearchCategory.RECIPES,
      cost: 30000,
      timeToComplete: 7,
      requiredResearch: ["special_bakso"],
      unlocks: ["super_bakso_recipe"],
      bonuses: { qualityBonus: 0.3, profitBonus: 0.2, reputationBonus: 0.1 }
    });

    // Side dishes
    this.addResearchItem({
      id: "fried_wontons",
      name: "Fried Wonton Recipe",
      description: "Learn to make crispy fried wontons as a side dish.",
      category: ResearchCategory.RECIPES,
      cost: 10000,
      timeToComplete: 3,
      requiredResearch: [],
      unlocks: ["fried_wontons_recipe"],
      bonuses: { profitBonus: 0.05 }
    });

    // Drinks
    this.addResearchItem({
      id: "tea_varieties",
      name: "Tea Varieties",
      description: "Research different tea varieties to serve with bakso.",
      category: ResearchCategory.RECIPES,
      cost: 7500,
      timeToComplete: 2,
      requiredResearch: [],
      unlocks: ["tea_recipe"],
      bonuses: { profitBonus: 0.05 }
    });

    this.addResearchItem({
      id: "coffee_blends",
      name: "Coffee Blends",
      description: "Develop signature coffee blends to serve with bakso.",
      category: ResearchCategory.RECIPES,
      cost: 12000,
      timeToComplete: 3,
      requiredResearch: [],
      unlocks: ["coffee_recipe"],
      bonuses: { profitBonus: 0.08 }
    });

    this.addResearchItem({
      id: "syrup_drinks",
      name: "Syrup Drink Recipes",
      description: "Create refreshing syrup drink recipes.",
      category: ResearchCategory.RECIPES,
      cost: 9000,
      timeToComplete: 2,
      requiredResearch: [],
      unlocks: ["syrup_drink_recipe"],
      bonuses: { profitBonus: 0.05 }
    });

    // Equipment innovations
    this.addResearchItem({
      id: "energy_efficient_cooking",
      name: "Energy Efficient Cooking",
      description: "Research methods to reduce energy costs in cooking.",
      category: ResearchCategory.EQUIPMENT,
      cost: 20000,
      timeToComplete: 5,
      requiredResearch: [],
      unlocks: ["efficient_stove_upgrade"],
      bonuses: { efficiencyBonus: 0.1 }
    });

    // Marketing research
    this.addResearchItem({
      id: "local_market_research",
      name: "Local Market Research",
      description: "Study the local market to better target advertising and adjust prices.",
      category: ResearchCategory.MARKETING,
      cost: 15000,
      timeToComplete: 4,
      requiredResearch: [],
      unlocks: ["local_marketing_campaign"],
      bonuses: { customerBonus: 0.15, reputationBonus: 0.05 }
    });

    this.addResearchItem({
      id: "brand_identity",
      name: "Brand Identity Development",
      description: "Develop a strong brand identity for your bakso business.",
      category: ResearchCategory.MARKETING,
      cost: 25000,
      timeToComplete: 5,
      requiredResearch: ["local_market_research"],
      unlocks: ["branding_campaign"],
      bonuses: { reputationBonus: 0.1, customerBonus: 0.1 }
    });

    // Premium ingredients
    this.addResearchItem({
      id: "premium_meats_sourcing",
      name: "Premium Meat Sourcing",
      description: "Research sources for higher quality meats.",
      category: ResearchCategory.INGREDIENTS,
      cost: 18000,
      timeToComplete: 4,
      requiredResearch: [],
      unlocks: ["premium_meat_supplier"],
      bonuses: { qualityBonus: 0.15 }
    });

    this.addResearchItem({
      id: "artisanal_spices",
      name: "Artisanal Spice Blends",
      description: "Develop unique spice blends for your bakso.",
      category: ResearchCategory.INGREDIENTS,
      cost: 12000,
      timeToComplete: 3,
      requiredResearch: [],
      unlocks: ["artisanal_spice_blend"],
      bonuses: { qualityBonus: 0.1, reputationBonus: 0.05 }
    });
  }

  /**
   * Add a research item to the available items
   */
  private addResearchItem(item: ResearchItem): void {
    this.researchItems[item.id] = item;
  }

  /**
   * Add initial research items available at the start of a new game
   */
  private addInitialResearch(state: GameState): void {
    const initialResearchIds = [
      "improved_broth", 
      "meat_blending_technique", 
      "tea_varieties", 
      "fried_wontons"
    ];
    
    initialResearchIds.forEach(id => {
      const item = this.researchItems[id];
      if (item) {
        state.research.available[id] = {
          id,
          progress: 0,
          started: false,
          completed: false
        };
      }
    });
  }

  /**
   * Start a research project
   */
  startResearch(state: GameState, researchId: string): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Check if research exists and is available
    if (!newState.research.available[researchId]) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Research not available" });
      }
      return state;
    }
    
    // Check if we already have active research
    if (newState.research.activeResearch) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Already researching something else" });
      }
      return state;
    }
    
    const researchItem = this.researchItems[researchId];
    
    // Check if player can afford the research
    if (newState.money < researchItem.cost) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Not enough money for this research" });
      }
      return state;
    }
    
    // Pay for research
    newState.money -= researchItem.cost;
    
    // Set as active research
    newState.research.activeResearch = researchId;
    newState.research.available[researchId].started = true;
    newState.research.available[researchId].dayStarted = newState.day;
    
    // Emit research started event
    if (this.eventBus) {
      this.eventBus.emit("research:started", {
        researchId,
        cost: researchItem.cost,
        timeToComplete: researchItem.timeToComplete
      });
    }
    
    return newState;
  }

  /**
   * Process daily research progress
   */
  processDailyResearch(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Check if we have active research
    const activeResearchId = newState.research.activeResearch;
    if (!activeResearchId) return newState;
    
    // Get the research item
    const researchItem = this.researchItems[activeResearchId];
    const researchProgress = newState.research.available[activeResearchId];
    
    if (!researchItem || !researchProgress) return newState;
    
    // Calculate progress (days passed / time to complete)
    const daysSinceStart = newState.day - (researchProgress.dayStarted || 0);
    const progressPercent = Math.min(100, Math.ceil((daysSinceStart / researchItem.timeToComplete) * 100));
    
    // Update progress
    researchProgress.progress = progressPercent;
    
    // Check if research is complete
    if (progressPercent >= 100 && !researchProgress.completed) {
      // Mark as completed
      researchProgress.completed = true;
      researchProgress.dayCompleted = newState.day;
      
      // Clear active research
      newState.research.activeResearch = null;
      
      // Move to completed research
      newState.research.completed[activeResearchId] = researchProgress;
      
      // Unlock new research items
      this.unlockDependentResearch(newState, activeResearchId);
      
      // Apply bonuses from research
      this.applyResearchBonuses(newState, researchItem);
      
      // Emit research completed event
      if (this.eventBus) {
        this.eventBus.emit("research:completed", {
          researchId: activeResearchId,
          unlockedItems: researchItem.unlocks,
          bonuses: researchItem.bonuses
        });
      }
    } else if (progressPercent < 100) {
      // Emit research progress event
      if (this.eventBus) {
        this.eventBus.emit("research:progress", {
          researchId: activeResearchId,
          progress: progressPercent
        });
      }
    }
    
    return newState;
  }

  /**
   * Unlock new research based on completed research
   */
  private unlockDependentResearch(state: GameState, completedResearchId: string): void {
    // Find research items that depend on this one
    for (const [id, item] of Object.entries(this.researchItems)) {
      // Skip if already available or completed
      if (state.research.available[id] || state.research.completed[id]) {
        continue;
      }
      
      // Check if this research depends on the completed one
      if (item.requiredResearch.includes(completedResearchId)) {
        // Check if all requirements are met
        const allReqsMet = item.requiredResearch.every(
          reqId => state.research.completed[reqId]
        );
        
        if (allReqsMet) {
          // Add to available research
          state.research.available[id] = {
            id,
            progress: 0,
            started: false,
            completed: false
          };
          
          // Emit research unlocked event
          if (this.eventBus) {
            this.eventBus.emit("research:unlocked", {
              researchId: id,
              name: item.name,
              description: item.description
            });
          }
        }
      }
    }
  }

  /**
   * Apply bonuses from completed research
   */
  private applyResearchBonuses(state: GameState, researchItem: ResearchItem): void {
    // Initialize bonuses if they don't exist
    if (!state.researchBonuses) {
      state.researchBonuses = {
        qualityBonus: 0,
        efficiencyBonus: 0,
        customerBonus: 0,
        reputationBonus: 0,
        profitBonus: 0
      };
    }
    
    // Apply each bonus
    const bonuses = researchItem.bonuses;
    if (bonuses.qualityBonus) {
      state.researchBonuses.qualityBonus += bonuses.qualityBonus;
    }
    if (bonuses.efficiencyBonus) {
      state.researchBonuses.efficiencyBonus += bonuses.efficiencyBonus;
    }
    if (bonuses.customerBonus) {
      state.researchBonuses.customerBonus += bonuses.customerBonus;
    }
    if (bonuses.reputationBonus) {
      state.researchBonuses.reputationBonus += bonuses.reputationBonus;
    }
    if (bonuses.profitBonus) {
      state.researchBonuses.profitBonus += bonuses.profitBonus;
    }
    
    // Unlock items based on research
    this.unlockResearchRewards(state, researchItem);
  }

  /**
   * Unlock recipes, ingredients, or other items based on completed research
   */
  private unlockResearchRewards(state: GameState, researchItem: ResearchItem): void {
    // Process each unlock
    researchItem.unlocks.forEach(unlockId => {
      // Check what type of item this is and unlock it
      if (unlockId.endsWith("_recipe")) {
        this.unlockRecipe(state, unlockId);
      } else if (unlockId.endsWith("_supplier")) {
        this.unlockIngredientSupplier(state, unlockId);
      } else if (unlockId.endsWith("_campaign")) {
        this.unlockMarketingCampaign(state, unlockId);
      } else if (unlockId.endsWith("_upgrade")) {
        this.unlockEquipmentUpgrade(state, unlockId);
      } else if (unlockId.endsWith("_process")) {
        this.unlockProcess(state, unlockId);
      } else if (unlockId.endsWith("_blend")) {
        this.unlockIngredientBlend(state, unlockId);
      }
    });
  }

  /**
   * Unlock a recipe
   */
  private unlockRecipe(state: GameState, recipeId: string): void {
    // Find the recipe and unlock it
    if (!state.unlockedRecipes) {
      state.unlockedRecipes = [];
    }
    
    if (!state.unlockedRecipes.includes(recipeId)) {
      state.unlockedRecipes.push(recipeId);
      
      // Emit recipe unlocked event
      if (this.eventBus) {
        this.eventBus.emit("recipe:unlocked", { recipeId });
      }
    }
  }

  /**
   * Unlock an ingredient supplier
   */
  private unlockIngredientSupplier(state: GameState, supplierId: string): void {
    if (!state.unlockedSuppliers) {
      state.unlockedSuppliers = [];
    }
    
    if (!state.unlockedSuppliers.includes(supplierId)) {
      state.unlockedSuppliers.push(supplierId);
      
      // Emit supplier unlocked event
      if (this.eventBus) {
        this.eventBus.emit("supplier:unlocked", { supplierId });
      }
    }
  }

  /**
   * Unlock a marketing campaign
   */
  private unlockMarketingCampaign(state: GameState, campaignId: string): void {
    if (!state.unlockedMarketingCampaigns) {
      state.unlockedMarketingCampaigns = [];
    }
    
    if (!state.unlockedMarketingCampaigns.includes(campaignId)) {
      state.unlockedMarketingCampaigns.push(campaignId);
      
      // Emit campaign unlocked event
      if (this.eventBus) {
        this.eventBus.emit("marketing:campaign:unlocked", { campaignId });
      }
    }
  }

  /**
   * Unlock an equipment upgrade
   */
  private unlockEquipmentUpgrade(state: GameState, upgradeId: string): void {
    if (!state.unlockedEquipmentUpgrades) {
      state.unlockedEquipmentUpgrades = [];
    }
    
    if (!state.unlockedEquipmentUpgrades.includes(upgradeId)) {
      state.unlockedEquipmentUpgrades.push(upgradeId);
      
      // Emit equipment upgrade unlocked event
      if (this.eventBus) {
        this.eventBus.emit("equipment:upgrade:unlocked", { upgradeId });
      }
    }
  }

  /**
   * Unlock a cooking process
   */
  private unlockProcess(state: GameState, processId: string): void {
    if (!state.unlockedProcesses) {
      state.unlockedProcesses = [];
    }
    
    if (!state.unlockedProcesses.includes(processId)) {
      state.unlockedProcesses.push(processId);
      
      // Emit process unlocked event
      if (this.eventBus) {
        this.eventBus.emit("process:unlocked", { processId });
      }
    }
  }

  /**
   * Unlock an ingredient blend
   */
  private unlockIngredientBlend(state: GameState, blendId: string): void {
    if (!state.unlockedBlends) {
      state.unlockedBlends = [];
    }
    
    if (!state.unlockedBlends.includes(blendId)) {
      state.unlockedBlends.push(blendId);
      
      // Emit blend unlocked event
      if (this.eventBus) {
        this.eventBus.emit("blend:unlocked", { blendId });
      }
    }
  }

  /**
   * Get all research items
   */
  getAllResearchItems(): ResearchItem[] {
    return Object.values(this.researchItems);
  }

  /**
   * Get research item by ID
   */
  getResearchItem(id: string): ResearchItem | undefined {
    return this.researchItems[id];
  }

  /**
   * Get research items by category
   */
  getResearchByCategory(category: ResearchCategory): ResearchItem[] {
    return Object.values(this.researchItems).filter(
      item => item.category === category
    );
  }

  /**
   * Check if all prerequisites for a research item are met
   */
  arePrerequisitesMet(state: GameState, researchId: string): boolean {
    const research = this.researchItems[researchId];
    if (!research) return false;
    
    return research.requiredResearch.every(
      reqId => state.research?.completed?.[reqId]
    );
  }

  /**
   * Get active research progress information
   */
  getActiveResearchProgress(state: GameState): {
    id: string;
    name: string;
    progress: number;
    daysLeft: number;
  } | null {
    const activeResearchId = state.research?.activeResearch;
    if (!activeResearchId) return null;
    
    const research = this.researchItems[activeResearchId];
    const progress = state.research?.available?.[activeResearchId];
    
    if (!research || !progress) return null;
    
    const daysPassed = state.day - (progress.dayStarted || 0);
    const daysLeft = Math.max(0, research.timeToComplete - daysPassed);
    
    return {
      id: activeResearchId,
      name: research.name,
      progress: progress.progress,
      daysLeft
    };
  }
}