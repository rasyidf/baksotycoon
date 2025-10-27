// Game state types
export interface Ingredient {
  name: string
  price: number
  quantity: number
  unit: string
}

export interface Recipe {
  name: string
  description: string
  ingredients: Record<string, number>
  baseAppeal: number
  category: MenuCategory // New: Categorize recipes by type
  isAvailable: boolean   // New: Control availability of menu items
}

// New: Menu categories enum
export enum MenuCategory {
  Food = "food",
  Drink = "drink",
  Side = "side"
}

// New: Upgrade categories
export enum UpgradeCategory {
  Tool = "tool",
  Ingredient = "ingredient",
  Location = "location"
}

export interface Upgrade {
  name: string
  description: string
  price: number
  purchased: boolean
  effect: UpgradeEffect
  category: UpgradeCategory // New: categorize upgrades
  icon?: string // New: icon path for UI display
}

export interface UpgradeEffect {
  type: "efficiency" | "capacity" | "quality" | "appeal"
  value: number
}

// New: Location types and interfaces for Store Management
export enum LocationType {
  STREET_CART = "street_cart",
  FOOD_COURT = "food_court",
  SMALL_SHOP = "small_shop",
  RESTAURANT = "restaurant", 
  FRANCHISE = "franchise"
}

export interface Location {
  id: string
  name: string
  description: string
  type: LocationType
  rent: number // Daily rent cost
  rentalCost: number // Cost to rent this location
  purchasePrice: number // Cost to buy instead of rent
  maintenanceCost: number // Daily maintenance cost
  customerMultiplier: number // Affects number of customers
  appealMultiplier: number // Affects appeal
  maxEquipment: number // Max equipment capacity
  unlocked: boolean // Whether the location is available
  owned: boolean // Whether the player owns this location
  rented: boolean // Whether the player is renting this location
  equipmentIds: string[] // IDs of installed equipment
  menuIds: string[] // IDs of menu items available at this location
  franchiseOf?: string // If this is a franchise, ID of the original location
  dailyRevenue?: number // Today's revenue for this location
  dailyExpenses?: number // Today's expenses for this location
  popularity?: number // Location-specific popularity rating
}

// New: Store-specific menu item
export interface StoreMenuItem {
  id: string
  recipeId: string
  locationId: string
  price: number
  isAvailable: boolean
  salesCount: number // Track sales for this specific menu item
}

// New: Equipment types for different production systems
export interface Equipment {
  id: string
  name: string
  description: string
  category: UpgradeCategory.Tool
  price: number
  maintenanceCost: number // Daily cost to maintain
  efficiencyBonus: number // Efficiency boost
  qualityBonus: number // Quality boost
  owned: boolean
  installedAt?: string // Location ID where it's installed, if any
}

export interface IngredientUpgrade {
  id: string
  name: string
  description: string
  category: UpgradeCategory.Ingredient
  price: number
  affectedIngredientIds: string[] // Which ingredients it affects
  qualityBonus: number // Quality bonus
  priceDiscount: number // Price discount as percentage
  purchased: boolean
}

export interface DailyStats {
  sales: number
  revenue: number
  expenses: number
  profit: number
  itemsSold: Record<string, number> // New: Track sales by item
  locationRevenue?: Record<string, number> // New: Revenue by location
  franchiseRoyalties?: number // New: Income from franchise royalties
}

// Updated GameState to include store management elements
export interface GameState {
  money: number
  day: number
  dayInProgress: boolean
  currentPrice: number
  reputation: number
  ingredients: Record<string, Ingredient>
  recipes: Record<string, Recipe>
  upgrades: Record<string, Upgrade>
  activeRecipe: string
  totalSales: number
  customersServed: number
  customerFeedback: string[]
  dailyStats: DailyStats
  menuPrices: Record<string, number> // New: Store price for each menu item
  
  // New store management properties
  activeLocationId?: string // Currently active location
  locations?: Record<string, Location>
  equipment?: Record<string, Equipment>
  ingredientUpgrades?: Record<string, IngredientUpgrade>
  dailyRentExpenses?: number
  dailyMaintenanceExpenses?: number
  
  // New franchise management properties
  storeMenuItems?: Record<string, StoreMenuItem[]> // Menu items by location ID
  franchiseFee?: number // Fee to open a franchise of your restaurant
  royaltyPercentage?: number // Percentage of franchise revenue you receive
  franchiseCount?: number // Number of franchise locations
  franchiseLocations?: string[] // IDs of franchise locations
  franchisingUnlocked?: boolean // Whether franchising is unlocked
  
  // Game calendar and time system
  currentShift?: ShiftType | null;
  shiftInProgress?: boolean;
  completedShifts?: Record<ShiftType, number>; // Count of completed shifts by type
  
  // Staff management
  staff?: StaffState;
  
  // Marketing and reputation
  marketingLevel?: number;
  marketingCampaigns?: Record<string, MarketingCampaign>;
  
  // Game progression
  unlockedFeatures?: string[];
}

// Staff management
export type StaffRole = "cashier" | "cook" | "manager";

export interface Employee {
  id?: string;
  name: string;
  role: StaffRole;
  skill: number;
  salary: number;
  hireDate?: number;
  locationId?: string | null;
  performance?: number;
  satisfaction?: number;
}

export interface StaffState {
  employees: Record<string, Employee>;
  applicants: Employee[];
}

// Customer types
export interface Customer {
  id: string
  name: string
  pricePreference: number
  qualityPreference: number
  patience: number
  preferences?: MenuCategory[] // New: Customer menu preferences
  willBuy: (price: number, quality: number) => boolean
  generateFeedback: (price: number, quality: number) => string
}

// Weather and time effects
export interface WeatherEffect {
  type: "sunny" | "rainy" | "cloudy"
  customerModifier: number
  priceModifier: number
}

// Shift-based gameplay system
export enum ShiftType {
  MORNING = "morning",
  EVENING = "evening",
  NIGHT = "night"
}

// Game events
export interface GameEvent {
  type: string
  message: string
  effect: (state: GameState) => GameState
}

export interface CustomerVisual {
  id: string
  name: string
  x: number
  y: number
  showSpeechBubble: boolean
  willBuy: boolean
  color: number
  spriteIndex: number
}

// Marketing campaigns
export interface MarketingCampaign {
  id: string;
  name: string;
  description: string;
  cost: number;
  duration: number; // Duration in days
  daysRemaining: number; // Days left in campaign
  customerBoost: number; // Percentage boost to customer numbers
  reputationBoost: number; // Direct reputation points
  targetedCategory?: MenuCategory; // Optional targeted category for special boosts
  locationId?: string; // Optional specific location
  active: boolean;
}