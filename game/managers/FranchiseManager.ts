import { GameState, Location } from '../types';
import { StoreManager } from './StoreManager';
import { EventEmitter } from '../events/EventEmitter';
import type { GameEvents } from '../events/GameEvents';
import { IndonesianNameGenerator } from "../generators/IndonesianNameGenerator";

/**
 * Franchise location interface
 */
export interface FranchiseLocation {
  id: string;
  name: string;
  owner: string;
  location: string;
  startDay: number;
  initialInvestment: number;
  monthlyFee: number;
  royaltyPercent: number;
  profitShare: number;
  popularity: number;
  reputation: number;
  lastReportDay: number;
  dailyCustomers: number;
  monthlyProfit: number;
  totalProfit: number;
  status: FranchiseStatus;
  qualityLevel: number;
  contractYears: number;
  contractEndDay: number;
  contractRenewed: boolean;
  issues: FranchiseIssue[];
}

/**
 * Franchise status enum
 */
export enum FranchiseStatus {
  NEGOTIATING = "negotiating",
  OPENING = "opening",
  OPERATING = "operating",
  STRUGGLING = "struggling",
  SUCCESSFUL = "successful",
  CONTRACT_ENDING = "contract_ending",
  CLOSED = "closed"
}

/**
 * Franchise issue interface
 */
export interface FranchiseIssue {
  id: string;
  type: string;
  description: string;
  day: number;
  severity: number; // 1-5
  resolved: boolean;
  dayResolved?: number;
  resolutionCost?: number;
}

/**
 * Franchise request/application interface
 */
export interface FranchiseRequest {
  id: string;
  applicantName: string;
  location: string;
  dayRequested: number;
  initialInvestment: number;
  proposedMonthlyFee: number;
  proposedRoyalty: number;
  businessExperience: number; // 1-5
  financialStrength: number; // 1-5
  status: "pending" | "accepted" | "rejected";
  expiresDay: number;
}

/**
 * Expansion opportunity interface
 */
export interface ExpansionOpportunity {
  id: string;
  location: string;
  description: string;
  upfrontCost: number;
  potentialRevenue: number;
  risk: number; // 1-5
  expiresDay: number;
  dayAdded: number;
}

// Define franchise data interface since it's not in types module
export interface FranchiseData {
  locations: Location[];
  totalRevenue: number;
  managementLevel: number;
  staffQuality: number;
  marketingLevel: number;
  reputation: number;
}

export class FranchiseManager {
  private gameState: GameState;
  private storeManager: StoreManager;
  private eventBus: EventEmitter<GameEvents>;
  private nameGenerator: IndonesianNameGenerator = new IndonesianNameGenerator();

  constructor(gameState: GameState, storeManager: StoreManager, eventBus: EventEmitter<GameEvents>) {
    this.gameState = gameState;
    this.storeManager = storeManager;
    this.eventBus = eventBus;

    // Add franchise property to GameState if it doesn't exist
    if (!('franchiseData' in this.gameState)) {
      (this.gameState as any).franchiseData = {
        locations: [],
        totalRevenue: 0,
        managementLevel: 0,
        staffQuality: 0,
        marketingLevel: 0,
        reputation: 0
      };
    }
  }

  public unlockNewLocation(location: Location): boolean {
    // Check if player can afford the location
    if (this.gameState.money >= location.purchasePrice) {  // Using purchasePrice instead of unlockPrice
      // Deduct the price
      this.gameState.money -= location.purchasePrice;
      
      // Add location to franchise
      const franchiseData = (this.gameState as any).franchiseData as FranchiseData;
      if (!franchiseData.locations.some((loc: Location) => loc.id === location.id)) {
        franchiseData.locations.push({...location});
      }
      
      // Set the current location if this is the first one
      if (!('activeLocationId' in this.gameState)) {
        (this.gameState as any).activeLocationId = location.id;
      }
      
      // Notify the system about the new location
      this.eventBus.emit('franchise:location:unlocked', location);
      return true;
    }
    return false;
  }

  public switchLocation(locationId: string): boolean {
    if (this.locationExists(locationId)) {
      (this.gameState as any).activeLocationId = locationId;
      this.eventBus.emit('franchise:location:changed', locationId);
      return true;
    }
    return false;
  }

  public getCurrentLocation(): Location | undefined {
    const franchiseData = (this.gameState as any).franchiseData as FranchiseData;
    return franchiseData.locations.find(
      (loc: Location) => loc.id === (this.gameState as any).activeLocationId
    );
  }

  public getAllLocations(): Location[] {
    const franchiseData = (this.gameState as any).franchiseData as FranchiseData;
    return franchiseData.locations || [];
  }

  public upgradeManagement(levels: number = 1): boolean {
    const upgradeCost = this.getManagementUpgradeCost(levels);
    const franchiseData = (this.gameState as any).franchiseData as FranchiseData;
    
    if (this.gameState.money >= upgradeCost) {
      this.gameState.money -= upgradeCost;
      franchiseData.managementLevel += levels;
      this.eventBus.emit('franchise:upgraded', {
        type: 'management',
        newLevel: franchiseData.managementLevel
      });
      return true;
    }
    return false;
  }

  public upgradeStaffQuality(levels: number = 1): boolean {
    const upgradeCost = this.getStaffUpgradeCost(levels);
    const franchiseData = (this.gameState as any).franchiseData as FranchiseData;
    
    if (this.gameState.money >= upgradeCost) {
      this.gameState.money -= upgradeCost;
      franchiseData.staffQuality += levels;
      this.eventBus.emit('franchise:upgraded', {
        type: 'staff',
        newLevel: franchiseData.staffQuality
      });
      return true;
    }
    return false;
  }

  public upgradeMarketing(levels: number = 1): boolean {
    const upgradeCost = this.getMarketingUpgradeCost(levels);
    const franchiseData = (this.gameState as any).franchiseData as FranchiseData;
    
    if (this.gameState.money >= upgradeCost) {
      this.gameState.money -= upgradeCost;
      franchiseData.marketingLevel += levels;
      this.eventBus.emit('franchise:upgraded', {
        type: 'marketing',
        newLevel: franchiseData.marketingLevel
      });
      return true;
    }
    return false;
  }

  public collectFranchiseRevenue(): number {
    const franchiseData = (this.gameState as any).franchiseData as FranchiseData;
    
    // Calculate revenue based on franchise stats, locations, and passive income
    const baseRevenue = this.calculateBaseRevenue();
    const managementMultiplier = 1 + (franchiseData.managementLevel * 0.1);
    const staffMultiplier = 1 + (franchiseData.staffQuality * 0.15);
    const marketingMultiplier = 1 + (franchiseData.marketingLevel * 0.2);
    const reputationMultiplier = 1 + (franchiseData.reputation * 0.05);
    
    const totalRevenue = baseRevenue * managementMultiplier * staffMultiplier * 
                         marketingMultiplier * reputationMultiplier;
    
    // Add to player's money
    this.gameState.money += totalRevenue;
    
    // Add to franchise stats
    franchiseData.totalRevenue += totalRevenue;
    
    // Notify system
    this.eventBus.emit('franchise:revenue:collected', totalRevenue);
    
    return totalRevenue;
  }

  public getFranchiseStats(): FranchiseData {
    const franchiseData = (this.gameState as any).franchiseData as FranchiseData;
    return {...franchiseData};
  }

  public getLocationUpgrades(locationId: string): any {
    const franchiseData = (this.gameState as any).franchiseData as FranchiseData;
    const location = franchiseData.locations.find((loc: Location) => loc.id === locationId);
    if (!location) return null;
    
    return {
      equipment: location.equipmentIds || [],
      upgrades: [] // Location doesn't have upgrades property, so returning empty array
    };
  }

  // Helper methods
  private locationExists(locationId: string): boolean {
    const franchiseData = (this.gameState as any).franchiseData as FranchiseData;
    return franchiseData.locations.some((loc: Location) => loc.id === locationId);
  }

  private calculateBaseRevenue(): number {
    const franchiseData = (this.gameState as any).franchiseData as FranchiseData;
    
    // Each location contributes to passive income
    return franchiseData.locations.reduce((total: number, location: Location) => {
      // Income is based on location tier, equipment and upgrades
      const locationTierMultiplier = 100; // Location doesn't have tier property
      const equipmentBonus = this.calculateEquipmentBonus(location);
      const upgradeBonus = this.calculateUpgradesBonus(location);
      
      return total + locationTierMultiplier + equipmentBonus + upgradeBonus;
    }, 0);
  }

  private calculateEquipmentBonus(location: Location): number {
    if (!location.equipmentIds) return 0;
    
    // Sum up income bonuses from equipment
    let bonus = 0;
    for (const equipmentId of location.equipmentIds) {
      // Get equipment details from the store manager
      const equipment = this.storeManager.getEquipmentAtLocation(this.gameState, location.id)
        .find(equip => equip.id === equipmentId);
      
      if (equipment) {
        // Assuming equipment has an incomeBonus property or using efficiencyBonus instead
        bonus += equipment.efficiencyBonus * 100; // Convert efficiency to income bonus
      }
    }
    
    return bonus;
  }

  private calculateUpgradesBonus(location: Location): number {
    // Location doesn't have upgrades property in the type definition
    // Return a fixed bonus based on location characteristics instead
    return location.customerMultiplier * 50;
  }

  private getManagementUpgradeCost(levels: number): number {
    const basePrice = 5000;
    const franchiseData = (this.gameState as any).franchiseData as FranchiseData;
    const currentLevel = franchiseData.managementLevel;
    let totalCost = 0;
    
    for (let i = 0; i < levels; i++) {
      totalCost += basePrice * Math.pow(1.5, currentLevel + i);
    }
    
    return Math.floor(totalCost);
  }

  private getStaffUpgradeCost(levels: number): number {
    const basePrice = 3000;
    const franchiseData = (this.gameState as any).franchiseData as FranchiseData;
    const currentLevel = franchiseData.staffQuality;
    let totalCost = 0;
    
    for (let i = 0; i < levels; i++) {
      totalCost += basePrice * Math.pow(1.4, currentLevel + i);
    }
    
    return Math.floor(totalCost);
  }

  private getMarketingUpgradeCost(levels: number): number {
    const basePrice = 2500;
    const franchiseData = (this.gameState as any).franchiseData as FranchiseData;
    const currentLevel = franchiseData.marketingLevel;
    let totalCost = 0;
    
    for (let i = 0; i < levels; i++) {
      totalCost += basePrice * Math.pow(1.35, currentLevel + i);
    }
    
    return Math.floor(totalCost);
  }

  // Method to increase reputation based on various factors
  public increaseReputation(amount: number): void {
    const franchiseData = (this.gameState as any).franchiseData as FranchiseData;
    franchiseData.reputation += amount;
    this.eventBus.emit('franchise:reputation:changed', franchiseData.reputation);
  }

  /**
   * Connect the FranchiseManager to the event bus
   */
  setEventBus(eventBus: EventEmitter<GameEvents>): void {
    this.eventBus = eventBus;
  }

  /**
   * Initialize franchise-related state for a new game or when loading a saved game
   */
  initializeFranchiseState(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Initialize franchises if it doesn't exist
    if (!newState.franchises) {
      newState.franchises = {
        locations: {},
        requests: [],
        opportunities: [],
        stats: {
          totalFranchises: 0,
          totalInvestment: 0,
          totalMonthlyFees: 0,
          totalRoyalties: 0
        }
      };
    }
    
    return newState;
  }

  /**
   * Process daily franchise operations
   */
  processDailyFranchises(state: GameState): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Check if franchising is unlocked/enabled
    if (!this.isFranchisingEnabled(newState)) {
      return newState;
    }
    
    // Process each franchise location
    for (const [id, franchise] of Object.entries(newState.franchises.locations)) {
      this.processLocation(newState, franchise);
    }
    
    // Generate new franchise requests/opportunities
    if (this.shouldGenerateNewRequest(newState)) {
      this.generateFranchiseRequest(newState);
    }
    
    if (this.shouldGenerateNewOpportunity(newState)) {
      this.generateExpansionOpportunity(newState);
    }
    
    // Clear expired requests and opportunities
    this.clearExpired(newState);
    
    // Update franchise statistics
    this.updateFranchiseStats(newState);
    
    return newState;
  }

  /**
   * Process a franchise location's daily operations
   */
  private processLocation(state: GameState, franchise: FranchiseLocation): void {
    // Skip if franchise is closed
    if (franchise.status === FranchiseStatus.CLOSED) {
      return;
    }
    
    // Calculate days since last report
    const daysSinceLastReport = state.day - franchise.lastReportDay;
    
    // Only process once every 3 days to avoid too much micromanagement
    if (daysSinceLastReport < 3 && franchise.status !== FranchiseStatus.OPENING) {
      return;
    }
    
    // Update last report day
    franchise.lastReportDay = state.day;
    
    // Check if this is a new franchise opening
    if (franchise.status === FranchiseStatus.OPENING) {
      franchise.status = FranchiseStatus.OPERATING;
      
      if (this.eventBus) {
        this.eventBus.emit("franchise:opened", {
          franchiseId: franchise.id,
          name: franchise.name,
          location: franchise.location
        });
      }
    }
    
    // Calculate customers
    const baseCustomers = this.calculateBaseCustomers(state, franchise);
    
    // Apply randomness (between 0.8 and 1.2 times base)
    const randomFactor = 0.8 + (Math.random() * 0.4);
    const dailyCustomers = Math.floor(baseCustomers * randomFactor);
    
    franchise.dailyCustomers = dailyCustomers;
    
    // Calculate daily profit
    const dailyProfit = this.calculateDailyProfit(state, franchise, dailyCustomers);
    
    // Calculate owner's share (100% - profitShare)
    const franchiseeShare = dailyProfit * (1 - franchise.profitShare);
    
    // Calculate player's share (royalty percentage of total profit)
    const royaltyAmount = dailyProfit * (franchise.royaltyPercent / 100);
    
    // Update franchise financials
    franchise.monthlyProfit += dailyProfit;
    franchise.totalProfit += dailyProfit;
    
    // Give the player their royalty revenue
    state.money += royaltyAmount;
    
    // Add to daily revenue tracking
    if (!state.dailyStats.franchiseRevenue) {
      state.dailyStats.franchiseRevenue = 0;
    }
    state.dailyStats.franchiseRevenue += royaltyAmount;
    state.dailyStats.revenue += royaltyAmount;
    
    // Check for random issues
    this.checkForRandomIssues(state, franchise);
    
    // Check contract status
    this.checkContractStatus(state, franchise);
    
    // Update franchise status based on performance
    this.updateFranchiseStatus(franchise);
  }

  /**
   * Calculate the base number of customers for a franchise
   */
  private calculateBaseCustomers(state: GameState, franchise: FranchiseLocation): number {
    // Base customers influenced by:
    // 1. Player's overall reputation
    // 2. Franchise's location popularity
    // 3. Franchise's own reputation
    // 4. Random daily fluctuation
    
    const reputationFactor = (state.reputation / 5) * 0.5; // Max 0.5 contribution
    const popularityFactor = (franchise.popularity / 10) * 0.3; // Max 0.3 contribution
    const franchiseRepFactor = (franchise.reputation / 5) * 0.2; // Max 0.2 contribution
    
    const baseMultiplier = reputationFactor + popularityFactor + franchiseRepFactor;
    
    // Base daily customers (adjusted by difficulty and location)
    const locationFactor = {
      "city_center": 1.2,
      "mall": 1.5,
      "residential": 0.8,
      "business_district": 1.0,
      "tourist_area": 1.3
    }[franchise.location.split("_")[0]] || 1.0;
    
    // Calculate base customers
    return Math.floor(30 * baseMultiplier * locationFactor);
  }

  /**
   * Calculate the daily profit for a franchise
   */
  private calculateDailyProfit(state: GameState, franchise: FranchiseLocation, customers: number): number {
    // Average spending per customer (based on quality level)
    const averageSpending = 15000 + (franchise.qualityLevel * 5000); // In Indonesian Rupiah
    
    // Gross revenue
    const grossRevenue = customers * averageSpending;
    
    // Operating costs (approximately 70% of revenue for food business)
    const operatingCosts = grossRevenue * 0.7;
    
    // Net profit
    return grossRevenue - operatingCosts - franchise.monthlyFee / 30; // Daily share of monthly fee
  }

  /**
   * Check for random issues that might affect a franchise
   */
  private checkForRandomIssues(state: GameState, franchise: FranchiseLocation): void {
    // 5% chance of an issue occurring on any given day
    if (Math.random() < 0.05) {
      const possibleIssues = [
        {
          type: "quality",
          description: "Quality concerns reported by customers",
          severity: Math.floor(Math.random() * 3) + 1 // 1-3 severity
        },
        {
          type: "staff",
          description: "Staff reliability problems",
          severity: Math.floor(Math.random() * 3) + 2 // 2-4 severity
        },
        {
          type: "equipment",
          description: "Equipment breakdown",
          severity: Math.floor(Math.random() * 2) + 2 // 2-3 severity
        },
        {
          type: "supply",
          description: "Supply chain disruption",
          severity: Math.floor(Math.random() * 3) + 2 // 2-4 severity
        },
        {
          type: "competition",
          description: "New competitor opened nearby",
          severity: Math.floor(Math.random() * 3) + 1 // 1-3 severity
        }
      ];
      
      const issue = possibleIssues[Math.floor(Math.random() * possibleIssues.length)];
      
      // Create franchise issue
      const franchiseIssue: FranchiseIssue = {
        id: `issue_${state.day}_${Math.floor(Math.random() * 1000)}`,
        type: issue.type,
        description: issue.description,
        day: state.day,
        severity: issue.severity,
        resolved: false
      };
      
      // Add issue to franchise
      franchise.issues.push(franchiseIssue);
      
      // Emit event
      if (this.eventBus) {
        this.eventBus.emit("franchise:issue", {
          franchiseId: franchise.id,
          franchiseName: franchise.name,
          issue: franchiseIssue
        });
      }
      
      // Apply temporary effects of the issue
      switch (issue.type) {
        case "quality":
          franchise.reputation -= 0.1 * issue.severity;
          break;
          
        case "staff":
          franchise.dailyCustomers = Math.floor(franchise.dailyCustomers * (1 - (0.05 * issue.severity)));
          break;
          
        case "equipment":
          franchise.reputation -= 0.05 * issue.severity;
          franchise.dailyCustomers = Math.floor(franchise.dailyCustomers * (1 - (0.1 * issue.severity)));
          break;
          
        case "supply":
          franchise.dailyCustomers = Math.floor(franchise.dailyCustomers * (1 - (0.15 * issue.severity)));
          break;
          
        case "competition":
          franchise.popularity -= 0.2 * issue.severity;
          break;
      }
      
      // Cap reputation and popularity at minimum 1.0
      franchise.reputation = Math.max(1.0, franchise.reputation);
      franchise.popularity = Math.max(1.0, franchise.popularity);
    }
  }

  /**
   * Update a franchise's status based on its performance
   */
  private updateFranchiseStatus(franchise: FranchiseLocation): void {
    // Skip if in special statuses
    if (franchise.status === FranchiseStatus.CLOSED || 
        franchise.status === FranchiseStatus.OPENING || 
        franchise.status === FranchiseStatus.NEGOTIATING ||
        franchise.status === FranchiseStatus.CONTRACT_ENDING) {
      return;
    }
    
    // Check if franchise is struggling
    if (franchise.monthlyProfit < 0 || franchise.reputation < 2.0) {
      franchise.status = FranchiseStatus.STRUGGLING;
      return;
    }
    
    // Check if franchise is successful
    if (franchise.monthlyProfit > franchise.initialInvestment / 12 && franchise.reputation >= 4.0) {
      franchise.status = FranchiseStatus.SUCCESSFUL;
      return;
    }
    
    // Default operating status
    franchise.status = FranchiseStatus.OPERATING;
  }

  /**
   * Check a franchise's contract status
   */
  private checkContractStatus(state: GameState, franchise: FranchiseLocation): void {
    // Check if contract is near ending
    const daysLeft = franchise.contractEndDay - state.day;
    
    if (daysLeft <= 30 && daysLeft > 0 && 
        franchise.status !== FranchiseStatus.CONTRACT_ENDING &&
        franchise.status !== FranchiseStatus.CLOSED) {
      
      franchise.status = FranchiseStatus.CONTRACT_ENDING;
      
      // Notify player
      if (this.eventBus) {
        this.eventBus.emit("franchise:contract_ending", {
          franchiseId: franchise.id,
          franchiseName: franchise.name,
          daysLeft
        });
      }
    }
    
    // Check if contract has ended
    if (state.day >= franchise.contractEndDay && 
        franchise.status !== FranchiseStatus.CLOSED) {
      
      // If not renewed, close the franchise
      if (!franchise.contractRenewed) {
        this.closeFranchise(state, franchise);
      } else {
        // If renewed, extend the contract period
        franchise.contractEndDay = state.day + (franchise.contractYears * 365);
        franchise.contractRenewed = false;
        franchise.status = FranchiseStatus.OPERATING;
        
        // Notify player
        if (this.eventBus) {
          this.eventBus.emit("franchise:contract_renewed", {
            franchiseId: franchise.id,
            franchiseName: franchise.name,
            newEndDay: franchise.contractEndDay
          });
        }
      }
    }
  }

  /**
   * Close a franchise
   */
  private closeFranchise(state: GameState, franchise: FranchiseLocation): void {
    franchise.status = FranchiseStatus.CLOSED;
    
    // Update franchise stats
    state.franchises.stats.totalFranchises--;
    state.franchises.stats.totalMonthlyFees -= franchise.monthlyFee;
    state.franchises.stats.totalRoyalties -= (franchise.royaltyPercent / 100) * franchise.monthlyProfit;
    
    // Emit event
    if (this.eventBus) {
      this.eventBus.emit("franchise:closed", {
        franchiseId: franchise.id,
        franchiseName: franchise.name,
        reason: "contract_ended"
      });
    }
  }

  /**
   * Renew a franchise contract
   */
  renewFranchiseContract(state: GameState, franchiseId: string, 
    newRoyaltyPercent: number, newMonthlyFee: number, additionalYears: number = 3): GameState {
    
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    const franchise = newState.franchises.locations[franchiseId];
    
    if (!franchise || franchise.status === FranchiseStatus.CLOSED) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Franchise not found or already closed" });
      }
      return state;
    }
    
    // Check if contract is ready for renewal
    if (franchise.status !== FranchiseStatus.CONTRACT_ENDING) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Contract not ready for renewal yet" });
      }
      return state;
    }
    
    // Update contract terms
    franchise.royaltyPercent = newRoyaltyPercent;
    franchise.monthlyFee = newMonthlyFee;
    franchise.contractYears = additionalYears;
    franchise.contractRenewed = true;
    
    // Update franchise stats
    newState.franchises.stats.totalMonthlyFees += 
      (newMonthlyFee - franchise.monthlyFee);
    
    // Emit event
    if (this.eventBus) {
      this.eventBus.emit("franchise:contract_updated", {
        franchiseId,
        franchiseName: franchise.name,
        newRoyaltyPercent,
        newMonthlyFee,
        additionalYears
      });
    }
    
    return newState;
  }

  /**
   * Resolve a franchise issue
   */
  resolveIssue(state: GameState, franchiseId: string, issueId: string): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    const franchise = newState.franchises.locations[franchiseId];
    
    if (!franchise) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Franchise not found" });
      }
      return state;
    }
    
    // Find the issue
    const issueIndex = franchise.issues.findIndex(issue => issue.id === issueId);
    
    if (issueIndex === -1 || franchise.issues[issueIndex].resolved) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Issue not found or already resolved" });
      }
      return state;
    }
    
    const issue = franchise.issues[issueIndex];
    
    // Calculate resolution cost based on severity
    const resolutionCost = issue.severity * 5000000; // 5M IDR per severity point
    
    // Check if player can afford it
    if (newState.money < resolutionCost) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Not enough money to resolve this issue" });
      }
      return state;
    }
    
    // Apply the cost
    newState.money -= resolutionCost;
    
    // Mark issue as resolved
    issue.resolved = true;
    issue.dayResolved = newState.day;
    issue.resolutionCost = resolutionCost;
    
    // Restore franchise parameters based on issue type
    switch (issue.type) {
      case "quality":
        franchise.reputation = Math.min(5.0, franchise.reputation + (0.2 * issue.severity));
        break;
        
      case "staff":
        // Improvement is reflected in future daily calculations
        break;
        
      case "equipment":
        franchise.reputation = Math.min(5.0, franchise.reputation + (0.1 * issue.severity));
        break;
        
      case "supply":
        // Improvement is reflected in future daily calculations
        break;
        
      case "competition":
        franchise.popularity = Math.min(10.0, franchise.popularity + (0.3 * issue.severity));
        break;
    }
    
    // Add to daily expenses tracking
    if (!newState.dailyStats.franchiseExpenses) {
      newState.dailyStats.franchiseExpenses = 0;
    }
    newState.dailyStats.franchiseExpenses += resolutionCost;
    newState.dailyStats.expenses += resolutionCost;
    
    // Emit event
    if (this.eventBus) {
      this.eventBus.emit("franchise:issue:resolved", {
        franchiseId,
        franchiseName: franchise.name,
        issue,
        cost: resolutionCost
      });
    }
    
    return newState;
  }

  /**
   * Process a new franchise request
   */
  processFranchiseRequest(state: GameState, requestId: string, accept: boolean): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Find the request
    const requestIndex = newState.franchises.requests.findIndex(req => req.id === requestId);
    
    if (requestIndex === -1) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Franchise request not found" });
      }
      return state;
    }
    
    const request = newState.franchises.requests[requestIndex];
    
    // Update request status
    request.status = accept ? "accepted" : "rejected";
    
    // If accepted, create a new franchise
    if (accept) {
      const newFranchise: FranchiseLocation = {
        id: `franchise_${newState.day}_${Math.floor(Math.random() * 1000)}`,
        name: `${request.applicantName}'s Bakso`,
        owner: request.applicantName,
        location: request.location,
        startDay: newState.day,
        initialInvestment: request.initialInvestment,
        monthlyFee: request.proposedMonthlyFee,
        royaltyPercent: request.proposedRoyalty,
        profitShare: 0.2, // Player gets 20% of profits by default
        popularity: 5 + Math.random() * 3, // 5-8 initial popularity
        reputation: state.reputation * 0.8, // 80% of player's reputation
        lastReportDay: newState.day,
        dailyCustomers: 0,
        monthlyProfit: 0,
        totalProfit: 0,
        status: FranchiseStatus.OPENING,
        qualityLevel: 3 + Math.floor(request.businessExperience / 2), // 3-5 based on experience
        contractYears: 3, // 3-year initial contract
        contractEndDay: newState.day + (3 * 365), // 3 years from now
        contractRenewed: false,
        issues: []
      };
      
      // Add to franchises
      newState.franchises.locations[newFranchise.id] = newFranchise;
      
      // Update franchise stats
      newState.franchises.stats.totalFranchises++;
      newState.franchises.stats.totalInvestment += request.initialInvestment;
      newState.franchises.stats.totalMonthlyFees += request.proposedMonthlyFee;
      
      // Get franchise fee (typically 50% of initial investment)
      const franchiseFee = request.initialInvestment * 0.5;
      newState.money += franchiseFee;
      
      // Add to daily revenue tracking
      if (!newState.dailyStats.franchiseRevenue) {
        newState.dailyStats.franchiseRevenue = 0;
      }
      newState.dailyStats.franchiseRevenue += franchiseFee;
      newState.dailyStats.revenue += franchiseFee;
      
      // Emit event
      if (this.eventBus) {
        this.eventBus.emit("franchise:created", {
          franchise: newFranchise,
          franchiseFee
        });
      }
    } else {
      // If rejected, just remove from requests
      if (this.eventBus) {
        this.eventBus.emit("franchise:request:rejected", {
          request
        });
      }
    }
    
    // Remove request from list
    newState.franchises.requests.splice(requestIndex, 1);
    
    return newState;
  }

  /**
   * Process an expansion opportunity
   */
  processExpansionOpportunity(state: GameState, opportunityId: string, accept: boolean): GameState {
    // Create a deep copy of the state
    const newState = JSON.parse(JSON.stringify(state));
    
    // Find the opportunity
    const opportunityIndex = newState.franchises.opportunities.findIndex(opp => opp.id === opportunityId);
    
    if (opportunityIndex === -1) {
      if (this.eventBus) {
        this.eventBus.emit("error", { message: "Expansion opportunity not found" });
      }
      return state;
    }
    
    const opportunity = newState.franchises.opportunities[opportunityIndex];
    
    // Remove opportunity from list
    newState.franchises.opportunities.splice(opportunityIndex, 1);
    
    if (accept) {
      // Check if player can afford it
      if (newState.money < opportunity.upfrontCost) {
        if (this.eventBus) {
          this.eventBus.emit("error", { message: "Not enough money for this expansion opportunity" });
        }
        return state;
      }
      
      // Pay the cost
      newState.money -= opportunity.upfrontCost;
      
      // Add to daily expenses tracking
      if (!newState.dailyStats.expansionExpenses) {
        newState.dailyStats.expansionExpenses = 0;
      }
      newState.dailyStats.expansionExpenses += opportunity.upfrontCost;
      newState.dailyStats.expenses += opportunity.upfrontCost;
      
      // Generate a new franchise based on the opportunity
      const ownerName = this.nameGenerator.generateFullName();
      
      const newFranchise: FranchiseLocation = {
        id: `franchise_${newState.day}_${Math.floor(Math.random() * 1000)}`,
        name: `${ownerName}'s Bakso`,
        owner: ownerName,
        location: opportunity.location,
        startDay: newState.day,
        initialInvestment: opportunity.upfrontCost * 2, // Double the upfront cost
        monthlyFee: opportunity.upfrontCost / 20, // 1/20th of upfront as monthly fee
        royaltyPercent: 10, // 10% royalty
        profitShare: 0.25, // Player gets 25% of profits
        popularity: 6 + Math.random() * 3, // 6-9 initial popularity
        reputation: state.reputation * 0.9, // 90% of player's reputation
        lastReportDay: newState.day,
        dailyCustomers: 0,
        monthlyProfit: 0,
        totalProfit: 0,
        status: FranchiseStatus.OPENING,
        qualityLevel: 4, // Higher quality by default
        contractYears: 5, // 5-year initial contract
        contractEndDay: newState.day + (5 * 365), // 5 years from now
        contractRenewed: false,
        issues: []
      };
      
      // Add to franchises
      newState.franchises.locations[newFranchise.id] = newFranchise;
      
      // Update franchise stats
      newState.franchises.stats.totalFranchises++;
      newState.franchises.stats.totalInvestment += newFranchise.initialInvestment;
      newState.franchises.stats.totalMonthlyFees += newFranchise.monthlyFee;
      
      // Emit event
      if (this.eventBus) {
        this.eventBus.emit("franchise:expansion:accepted", {
          franchise: newFranchise,
          opportunity,
          cost: opportunity.upfrontCost
        });
      }
    } else {
      // If rejected, just notify
      if (this.eventBus) {
        this.eventBus.emit("franchise:expansion:rejected", {
          opportunity
        });
      }
    }
    
    return newState;
  }

  /**
   * Generate a new franchise request
   */
  private generateFranchiseRequest(state: GameState): void {
    // Locations for franchise requests
    const locations = [
      "city_center_south", "mall_grand_indonesia", "residential_menteng", 
      "business_district_west", "tourist_area_kota_tua", "mall_plaza_indonesia", 
      "residential_kemang", "business_district_south", "city_center_east",
      "tourist_area_ancol", "residential_pondok_indah", "mall_taman_anggrek"
    ];
    
    // Create a name for the applicant
    const applicantName = this.nameGenerator.generateFullName();
    
    // Create the request
    const request: FranchiseRequest = {
      id: `request_${state.day}_${Math.floor(Math.random() * 1000)}`,
      applicantName,
      location: locations[Math.floor(Math.random() * locations.length)],
      dayRequested: state.day,
      initialInvestment: 150000000 + Math.floor(Math.random() * 150000000), // 150M-300M IDR
      proposedMonthlyFee: 5000000 + Math.floor(Math.random() * 5000000), // 5M-10M IDR
      proposedRoyalty: 5 + Math.floor(Math.random() * 6), // 5-10%
      businessExperience: 1 + Math.floor(Math.random() * 5), // 1-5 experience level
      financialStrength: 2 + Math.floor(Math.random() * 4), // 2-5 financial strength
      status: "pending",
      expiresDay: state.day + 10 // Expires in 10 days
    };
    
    // Add to requests
    state.franchises.requests.push(request);
    
    // Emit event
    if (this.eventBus) {
      this.eventBus.emit("franchise:request:new", {
        request
      });
    }
  }

  /**
   * Generate a new expansion opportunity
   */
  private generateExpansionOpportunity(state: GameState): void {
    // Locations for expansion opportunities
    const locations = [
      "mall_senayan_city", "residential_bsd", "business_district_north", 
      "tourist_area_monas", "city_center_central", "mall_pacific_place", 
      "residential_kelapa_gading", "business_district_east", "tourist_area_tmii",
      "mall_kota_kasablanka", "residential_tebet", "business_district_selatan"
    ];
    
    // Descriptions for expansion opportunities
    const descriptions = [
      "A prime spot in a busy mall food court",
      "A street-side location with excellent foot traffic",
      "A well-known food stall location that just became available",
      "A restaurant space in a new development",
      "A food truck partnership opportunity",
      "A corner shop in a bustling neighborhood"
    ];
    
    // Create the opportunity
    const opportunity: ExpansionOpportunity = {
      id: `opportunity_${state.day}_${Math.floor(Math.random() * 1000)}`,
      location: locations[Math.floor(Math.random() * locations.length)],
      description: descriptions[Math.floor(Math.random() * descriptions.length)],
      upfrontCost: 100000000 + Math.floor(Math.random() * 200000000), // 100M-300M IDR
      potentialRevenue: 15000000 + Math.floor(Math.random() * 15000000), // 15M-30M IDR monthly
      risk: 1 + Math.floor(Math.random() * 5), // 1-5 risk level
      expiresDay: state.day + 15, // Expires in 15 days
      dayAdded: state.day
    };
    
    // Add to opportunities
    state.franchises.opportunities.push(opportunity);
    
    // Emit event
    if (this.eventBus) {
      this.eventBus.emit("franchise:opportunity:new", {
        opportunity
      });
    }
  }

  /**
   * Check if franchising is enabled
   */
  private isFranchisingEnabled(state: GameState): boolean {
    return (
      state.progression?.features?.franchise?.enabled &&
      state.reputation >= 3.5
    );
  }

  /**
   * Check if we should generate a new franchise request
   */
  private shouldGenerateNewRequest(state: GameState): boolean {
    // Requirements for new requests:
    // 1. Franchising enabled
    // 2. Player reputation >= 3.5
    // 3. Random chance (15% daily)
    // 4. Not too many pending requests (max 3)
    
    if (!this.isFranchisingEnabled(state)) return false;
    
    const pendingRequests = state.franchises.requests.filter(req => req.status === "pending").length;
    
    return (
      Math.random() < 0.15 &&
      pendingRequests < 3
    );
  }

  /**
   * Check if we should generate a new expansion opportunity
   */
  private shouldGenerateNewOpportunity(state: GameState): boolean {
    // Requirements for new opportunities:
    // 1. Franchising enabled
    // 2. Player reputation >= 4.0
    // 3. Random chance (10% daily)
    // 4. Not too many pending opportunities (max 2)
    
    if (!this.isFranchisingEnabled(state) || state.reputation < 4.0) return false;
    
    const pendingOpportunities = state.franchises.opportunities.length;
    
    return (
      Math.random() < 0.1 &&
      pendingOpportunities < 2
    );
  }

  /**
   * Clear expired requests and opportunities
   */
  private clearExpired(state: GameState): void {
    // Clear expired requests
    const expiredRequestsIndices = [];
    for (let i = 0; i < state.franchises.requests.length; i++) {
      if (state.franchises.requests[i].expiresDay <= state.day) {
        expiredRequestsIndices.push(i);
      }
    }
    
    // Remove in reverse order to avoid index issues
    for (let i = expiredRequestsIndices.length - 1; i >= 0; i--) {
      const index = expiredRequestsIndices[i];
      const request = state.franchises.requests[index];
      
      // Emit event for expired request
      if (this.eventBus) {
        this.eventBus.emit("franchise:request:expired", {
          request
        });
      }
      
      // Remove the request
      state.franchises.requests.splice(index, 1);
    }
    
    // Clear expired opportunities
    const expiredOpportunitiesIndices = [];
    for (let i = 0; i < state.franchises.opportunities.length; i++) {
      if (state.franchises.opportunities[i].expiresDay <= state.day) {
        expiredOpportunitiesIndices.push(i);
      }
    }
    
    // Remove in reverse order to avoid index issues
    for (let i = expiredOpportunitiesIndices.length - 1; i >= 0; i--) {
      const index = expiredOpportunitiesIndices[i];
      const opportunity = state.franchises.opportunities[index];
      
      // Emit event for expired opportunity
      if (this.eventBus) {
        this.eventBus.emit("franchise:opportunity:expired", {
          opportunity
        });
      }
      
      // Remove the opportunity
      state.franchises.opportunities.splice(index, 1);
    }
  }

  /**
   * Update franchise statistics
   */
  private updateFranchiseStats(state: GameState): void {
    // Reset totals for recalculation
    const stats = {
      totalFranchises: 0,
      totalInvestment: 0,
      totalMonthlyFees: 0,
      totalRoyalties: 0
    };
    
    // Calculate totals from active franchises
    for (const franchise of Object.values(state.franchises.locations)) {
      if (franchise.status !== FranchiseStatus.CLOSED) {
        stats.totalFranchises++;
        stats.totalInvestment += franchise.initialInvestment;
        stats.totalMonthlyFees += franchise.monthlyFee;
        stats.totalRoyalties += 
          (franchise.royaltyPercent / 100) * franchise.monthlyProfit;
      }
    }
    
    // Update stats
    state.franchises.stats = stats;
  }

  /**
   * Get summary of franchise operations
   */
  getFranchiseSummary(state: GameState): {
    totalFranchises: number;
    activeFranchises: number;
    totalMonthlyRevenue: number;
    totalInitialInvestment: number;
    avgReputation: number;
    franchisesByStatus: Record<string, number>;
  } {
    const franchises = Object.values(state.franchises?.locations || {});
    const activeFranchises = franchises.filter(f => f.status !== FranchiseStatus.CLOSED);
    
    // Count franchises by status
    const franchisesByStatus: Record<string, number> = {};
    for (const franchise of franchises) {
      franchisesByStatus[franchise.status] = (franchisesByStatus[franchise.status] || 0) + 1;
    }
    
    return {
      totalFranchises: franchises.length,
      activeFranchises: activeFranchises.length,
      totalMonthlyRevenue: state.franchises?.stats.totalMonthlyFees + 
                           state.franchises?.stats.totalRoyalties || 0,
      totalInitialInvestment: state.franchises?.stats.totalInvestment || 0,
      avgReputation: activeFranchises.length === 0 ? 0 :
        activeFranchises.reduce((sum, f) => sum + f.reputation, 0) / activeFranchises.length,
      franchisesByStatus
    };
  }

  /**
   * Get franchise issues requiring attention
   */
  getUnresolvedIssues(state: GameState): Array<{
    franchiseId: string;
    franchiseName: string;
    issue: FranchiseIssue;
  }> {
    const unresolvedIssues = [];
    
    // Check each franchise
    for (const [id, franchise] of Object.entries(state.franchises?.locations || {})) {
      // Skip if franchise is closed
      if (franchise.status === FranchiseStatus.CLOSED) {
        continue;
      }
      
      // Find unresolved issues
      for (const issue of franchise.issues) {
        if (!issue.resolved) {
          unresolvedIssues.push({
            franchiseId: id,
            franchiseName: franchise.name,
            issue
          });
        }
      }
    }
    
    return unresolvedIssues;
  }

  /**
   * Check if a location name is already taken by a franchise
   */
  isLocationNameTaken(state: GameState, locationName: string): boolean {
    // Check if any franchise has this location
    for (const franchise of Object.values(state.franchises?.locations || {})) {
      if (franchise.location === locationName && 
          franchise.status !== FranchiseStatus.CLOSED) {
        return true;
      }
    }
    
    return false;
  }
}