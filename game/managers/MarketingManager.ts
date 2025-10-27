import { EventEmitter } from "../events/EventEmitter";
import type { GameEvents } from "../events/GameEvents";
import type { GameState } from "../types";

/**
 * Marketing campaign types
 */
export enum MarketingCampaignType {
  LOCAL = "local",
  SOCIAL_MEDIA = "social_media",
  TRADITIONAL = "traditional",
  PROMOTIONAL = "promotional",
  BRANDING = "branding"
}

/**
 * Marketing campaign interface
 */
export interface MarketingCampaign {
  id: string;
  name: string;
  description: string;
  type: MarketingCampaignType;
  cost: number;
  duration: number; // In days
  cooldown: number; // In days before it can be run again
  customerMultiplier: number;
  reputationBoost: number;
  salesBoost: number;
  icon?: string;
  requiresResearch?: string;
  requiresReputation?: number;
  unlockedByDefault?: boolean;
}

/**
 * Active campaign interface
 */
export interface ActiveCampaign {
  id: string;
  startDay: number;
  endDay: number;
  remainingDays: number;
}

/**
 * Manager for marketing campaigns and promotional activities
 */
export default class MarketingManager {
  private eventBus: EventEmitter<GameEvents> | null = null;
  private marketingCampaigns: Record<string, MarketingCampaign> = {};

  /**
   * Connect the MarketingManager to the event bus
   */
  setEventBus(eventBus: EventEmitter<GameEvents>): void {
    this.eventBus = eventBus;
  }

  /**
   * Initialize marketing-related state for a new game or when loading a saved game
   */
  initializeMarketingState(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Initialize marketing data if it doesn't exist
    if (!newState.marketing) {
      newState.marketing = {
        activeCampaigns: [],
        pastCampaigns: [],
        campaignsOnCooldown: {},
        unlockedCampaigns: []
      };
      
      // Define all marketing campaigns
      this.defineCampaigns();
      
      // Add default unlocked campaigns
      this.addDefaultCampaigns(newState);
    }
    
    return newState;
  }

  /**
   * Define all marketing campaigns available in the game
   */
  private defineCampaigns(): void {
    // Local marketing campaigns
    this.addCampaign({
      id: "flyers_distribution",
      name: "Flyers Distribution",
      description: "Distribute flyers in the neighborhood to attract local customers.",
      type: MarketingCampaignType.LOCAL,
      cost: 3000,
      duration: 3,
      cooldown: 7,
      customerMultiplier: 1.2,
      reputationBoost: 0.05,
      salesBoost: 1.1,
      unlockedByDefault: true
    });

    this.addCampaign({
      id: "local_food_event",
      name: "Local Food Event Participation",
      description: "Set up a booth at a local food event or market.",
      type: MarketingCampaignType.LOCAL,
      cost: 8000,
      duration: 2,
      cooldown: 14,
      customerMultiplier: 1.3,
      reputationBoost: 0.1,
      salesBoost: 1.15,
      unlockedByDefault: true
    });

    // Social media campaigns
    this.addCampaign({
      id: "social_media_basic",
      name: "Social Media Promotion",
      description: "Run a basic social media campaign promoting your bakso stand.",
      type: MarketingCampaignType.SOCIAL_MEDIA,
      cost: 5000,
      duration: 5,
      cooldown: 10,
      customerMultiplier: 1.25,
      reputationBoost: 0.08,
      salesBoost: 1.1,
      unlockedByDefault: true
    });

    this.addCampaign({
      id: "food_blogger_collab",
      name: "Food Blogger Collaboration",
      description: "Invite local food bloggers to try your bakso and write reviews.",
      type: MarketingCampaignType.SOCIAL_MEDIA,
      cost: 12000,
      duration: 4,
      cooldown: 21,
      customerMultiplier: 1.4,
      reputationBoost: 0.15,
      salesBoost: 1.2,
      requiresReputation: 3
    });

    this.addCampaign({
      id: "viral_challenge",
      name: "Bakso Challenge",
      description: "Create a viral bakso eating challenge on social media.",
      type: MarketingCampaignType.SOCIAL_MEDIA,
      cost: 20000,
      duration: 7,
      cooldown: 30,
      customerMultiplier: 1.5,
      reputationBoost: 0.2,
      salesBoost: 1.25,
      requiresReputation: 3.5
    });

    // Traditional advertising
    this.addCampaign({
      id: "local_newspaper_ad",
      name: "Local Newspaper Ad",
      description: "Place an advertisement in the local newspaper.",
      type: MarketingCampaignType.TRADITIONAL,
      cost: 10000,
      duration: 7,
      cooldown: 14,
      customerMultiplier: 1.3,
      reputationBoost: 0.1,
      salesBoost: 1.15,
      requiresResearch: "local_marketing_campaign"
    });

    this.addCampaign({
      id: "radio_spot",
      name: "Radio Advertisement",
      description: "Run a radio spot promoting your bakso business.",
      type: MarketingCampaignType.TRADITIONAL,
      cost: 15000,
      duration: 5,
      cooldown: 21,
      customerMultiplier: 1.35,
      reputationBoost: 0.12,
      salesBoost: 1.2,
      requiresResearch: "local_marketing_campaign"
    });

    this.addCampaign({
      id: "local_tv_feature",
      name: "Local TV Feature",
      description: "Get your restaurant featured on a local TV program.",
      type: MarketingCampaignType.TRADITIONAL,
      cost: 30000,
      duration: 3,
      cooldown: 30,
      customerMultiplier: 1.6,
      reputationBoost: 0.25,
      salesBoost: 1.3,
      requiresReputation: 4,
      requiresResearch: "branding_campaign"
    });

    // Promotional campaigns
    this.addCampaign({
      id: "discount_week",
      name: "Discount Week",
      description: "Offer a week of special discounts to attract more customers.",
      type: MarketingCampaignType.PROMOTIONAL,
      cost: 5000,
      duration: 7,
      cooldown: 30,
      customerMultiplier: 1.5,
      reputationBoost: 0.05,
      salesBoost: 1.0, // No sales boost as prices are discounted
      unlockedByDefault: true
    });

    this.addCampaign({
      id: "buy_one_get_one",
      name: "Buy One Get One Free",
      description: "Run a limited-time buy one get one free promotion.",
      type: MarketingCampaignType.PROMOTIONAL,
      cost: 8000,
      duration: 3,
      cooldown: 21,
      customerMultiplier: 1.7,
      reputationBoost: 0.1,
      salesBoost: 0.9, // Sales reduce due to promotion
      unlockedByDefault: true
    });

    this.addCampaign({
      id: "seasonal_special",
      name: "Seasonal Special",
      description: "Create a limited-time seasonal bakso variation.",
      type: MarketingCampaignType.PROMOTIONAL,
      cost: 15000,
      duration: 10,
      cooldown: 60,
      customerMultiplier: 1.4,
      reputationBoost: 0.15,
      salesBoost: 1.2,
      requiresReputation: 3.5
    });

    // Branding campaigns
    this.addCampaign({
      id: "brand_identity",
      name: "Brand Identity Campaign",
      description: "Invest in developing a strong brand identity for your bakso business.",
      type: MarketingCampaignType.BRANDING,
      cost: 40000,
      duration: 14,
      cooldown: 90,
      customerMultiplier: 1.3,
      reputationBoost: 0.3,
      salesBoost: 1.25,
      requiresResearch: "branding_campaign"
    });

    this.addCampaign({
      id: "franchise_promotion",
      name: "Franchise Promotion",
      description: "Promote your franchise opportunities to potential investors.",
      type: MarketingCampaignType.BRANDING,
      cost: 50000,
      duration: 10,
      cooldown: 60,
      customerMultiplier: 1.2,
      reputationBoost: 0.2,
      salesBoost: 1.1,
      requiresReputation: 4.5,
      requiresResearch: "branding_campaign"
    });
  }

  /**
   * Add a marketing campaign to available campaigns
   */
  private addCampaign(campaign: MarketingCampaign): void {
    this.marketingCampaigns[campaign.id] = campaign;
  }

  /**
   * Add default unlocked campaigns to the game state
   */
  private addDefaultCampaigns(state: GameState): void {
    Object.values(this.marketingCampaigns)
      .filter(campaign => campaign.unlockedByDefault)
      .forEach(campaign => {
        state.marketing.unlockedCampaigns.push(campaign.id);
      });
  }

  /**
   * Start a marketing campaign
   */
  startCampaign(state: GameState, campaignId: string): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Check if campaign exists and is unlocked
    if (!this.marketingCampaigns[campaignId] || 
        !newState.marketing.unlockedCampaigns.includes(campaignId)) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "This marketing campaign is not available" });
      }
      return state;
    }
    
    const campaign = this.marketingCampaigns[campaignId];
    
    // Check if campaign is on cooldown
    const cooldownEnd = newState.marketing.campaignsOnCooldown[campaignId];
    if (cooldownEnd && newState.day < cooldownEnd) {
      if (this.eventBus) {
        this.eventBus.emit("error", { 
          message: `This campaign is on cooldown for ${cooldownEnd - newState.day} more days` 
        });
      }
      return state;
    }
    
    // Check if player can afford the campaign
    if (newState.money < campaign.cost) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Not enough money for this marketing campaign" });
      }
      return state;
    }
    
    // Check if any reputation requirements are met
    if (campaign.requiresReputation && newState.reputation < campaign.requiresReputation) {
      if (this.eventBus) {
        this.eventBus.emit("error", { 
          message: `You need a reputation of at least ${campaign.requiresReputation} to run this campaign` 
        });
      }
      return state;
    }
    
    // Pay for the campaign
    newState.money -= campaign.cost;
    
    // Add to active campaigns
    const activeCampaign = {
      id: campaignId,
      startDay: newState.day,
      endDay: newState.day + campaign.duration,
      remainingDays: campaign.duration
    };
    
    newState.marketing.activeCampaigns.push(activeCampaign);
    
    // Set the campaign effects in game state
    if (!newState.marketingEffects) {
      newState.marketingEffects = {
        customerMultiplier: 1.0,
        reputationBoost: 0.0,
        salesBoost: 1.0
      };
    }
    
    // Apply campaign effects
    newState.marketingEffects.customerMultiplier *= campaign.customerMultiplier;
    newState.marketingEffects.salesBoost *= campaign.salesBoost;
    
    // Apply immediate reputation boost
    newState.reputation = Math.min(5.0, newState.reputation + campaign.reputationBoost / 2);
    
    // Emit campaign started event
    if (this.eventBus) {
      this.eventBus.emit("marketing:campaign:started", {
        campaignId,
        name: campaign.name,
        duration: campaign.duration,
        cost: campaign.cost
      });
    }
    
    // Add to daily expenses for tracking
    if (!newState.dailyStats.marketingExpenses) {
      newState.dailyStats.marketingExpenses = 0;
    }
    newState.dailyStats.marketingExpenses += campaign.cost;
    newState.dailyStats.expenses += campaign.cost;
    
    return newState;
  }

  /**
   * Process daily updates for active marketing campaigns
   */
  processDailyMarketingUpdates(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Reset marketing effects
    newState.marketingEffects = {
      customerMultiplier: 1.0,
      reputationBoost: 0.0,
      salesBoost: 1.0
    };
    
    // Process each active campaign
    const stillActiveCampaigns: ActiveCampaign[] = [];
    const completedCampaigns: ActiveCampaign[] = [];
    
    for (const campaign of newState.marketing.activeCampaigns) {
      // Decrease remaining days
      campaign.remainingDays--;
      
      // Check if campaign is still active
      if (campaign.remainingDays > 0) {
        stillActiveCampaigns.push(campaign);
        
        // Apply campaign effects
        const campaignData = this.marketingCampaigns[campaign.id];
        if (campaignData) {
          newState.marketingEffects.customerMultiplier *= campaignData.customerMultiplier;
          newState.marketingEffects.salesBoost *= campaignData.salesBoost;
          
          // Apply daily reputation boost (divide total by duration)
          const dailyRepBoost = campaignData.reputationBoost / campaignData.duration;
          newState.reputation = Math.min(5.0, newState.reputation + dailyRepBoost);
        }
      } else {
        // Campaign has ended
        completedCampaigns.push(campaign);
        
        // Set cooldown
        const campaignData = this.marketingCampaigns[campaign.id];
        if (campaignData) {
          newState.marketing.campaignsOnCooldown[campaign.id] = newState.day + campaignData.cooldown;
        }
        
        // Add to past campaigns
        newState.marketing.pastCampaigns.push({
          ...campaign,
          endDay: newState.day
        });
      }
    }
    
    // Update active campaigns list
    newState.marketing.activeCampaigns = stillActiveCampaigns;
    
    // Emit events for completed campaigns
    if (this.eventBus) {
      for (const campaign of completedCampaigns) {
        this.eventBus.emit("marketing:campaign:ended", {
          campaignId: campaign.id,
          name: this.marketingCampaigns[campaign.id]?.name || "Unknown Campaign"
        });
      }
    }
    
    return newState;
  }

  /**
   * Unlock a marketing campaign
   */
  unlockCampaign(state: GameState, campaignId: string): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Check if campaign exists and isn't already unlocked
    if (!this.marketingCampaigns[campaignId] || 
        newState.marketing.unlockedCampaigns.includes(campaignId)) {
      return state;
    }
    
    // Add to unlocked campaigns
    newState.marketing.unlockedCampaigns.push(campaignId);
    
    // Emit campaign unlocked event
    if (this.eventBus) {
      this.eventBus.emit("marketing:campaign:unlocked", {
        campaignId,
        name: this.marketingCampaigns[campaignId].name
      });
    }
    
    return newState;
  }

  /**
   * Check for campaigns that should be unlocked based on research or reputation
   */
  checkForCampaignUnlocks(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Check each campaign
    for (const [id, campaign] of Object.entries(this.marketingCampaigns)) {
      // Skip already unlocked
      if (newState.marketing.unlockedCampaigns.includes(id)) {
        continue;
      }
      
      // Check reputation requirement
      const reputationMet = !campaign.requiresReputation || 
                           newState.reputation >= campaign.requiresReputation;
                           
      // Check research requirement
      const researchMet = !campaign.requiresResearch || 
                         (newState.unlockedMarketingCampaigns?.includes(campaign.requiresResearch) || 
                          newState.research?.completed?.[campaign.requiresResearch]);
                          
      // Unlock if all requirements met
      if (reputationMet && researchMet) {
        newState.marketing.unlockedCampaigns.push(id);
        
        // Emit campaign unlocked event
        if (this.eventBus) {
          this.eventBus.emit("marketing:campaign:unlocked", {
            campaignId: id,
            name: campaign.name
          });
        }
      }
    }
    
    return newState;
  }

  /**
   * Get all marketing campaigns
   */
  getAllCampaigns(): MarketingCampaign[] {
    return Object.values(this.marketingCampaigns);
  }

  /**
   * Get campaign by ID
   */
  getCampaign(id: string): MarketingCampaign | undefined {
    return this.marketingCampaigns[id];
  }

  /**
   * Get marketing campaigns by type
   */
  getCampaignsByType(type: MarketingCampaignType): MarketingCampaign[] {
    return Object.values(this.marketingCampaigns).filter(
      campaign => campaign.type === type
    );
  }

  /**
   * Get currently available campaigns (unlocked and not on cooldown)
   */
  getAvailableCampaigns(state: GameState): MarketingCampaign[] {
    if (!state.marketing) return [];
    
    return Object.values(this.marketingCampaigns).filter(campaign => {
      // Check if unlocked
      if (!state.marketing.unlockedCampaigns.includes(campaign.id)) return false;
      
      // Check if on cooldown
      const cooldownEnd = state.marketing.campaignsOnCooldown[campaign.id];
      if (cooldownEnd && state.day < cooldownEnd) return false;
      
      // Check if already active
      const isActive = state.marketing.activeCampaigns.some(
        active => active.id === campaign.id
      );
      if (isActive) return false;
      
      return true;
    });
  }

  /**
   * Get active marketing campaigns
   */
  getActiveCampaigns(state: GameState): Array<{campaign: MarketingCampaign, remaining: number}> {
    if (!state.marketing?.activeCampaigns) return [];
    
    return state.marketing.activeCampaigns
      .map(active => {
        const campaign = this.marketingCampaigns[active.id];
        if (!campaign) return null;
        
        return {
          campaign,
          remaining: active.remainingDays
        };
      })
      .filter(item => item !== null) as Array<{campaign: MarketingCampaign, remaining: number}>;
  }

  /**
   * Calculate the current marketing multiplier effect
   */
  calculateMarketingMultiplier(state: GameState): {
    customerMultiplier: number,
    reputationBoost: number,
    salesBoost: number
  } {
    if (!state.marketingEffects) {
      return {
        customerMultiplier: 1.0,
        reputationBoost: 0.0,
        salesBoost: 1.0
      };
    }
    
    return state.marketingEffects;
  }
}