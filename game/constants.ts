import type { GameState } from "./types"
import { MenuCategory } from "./types"

export const initialGameState: GameState = {
  money: 100000, // Rp 100,000
  day: 1,
  dayInProgress: false,
  currentPrice: 15000, // Rp 15,000
  reputation: 3.0,
  ingredients: {
    meat: {
      name: "Beef",
      price: 20000, // Rp 20,000 per kg
      quantity: 2, // kg
      unit: "kg",
    },
    noodles: {
      name: "Noodles",
      price: 5000, // Rp 5,000 per kg
      quantity: 3, // kg
      unit: "kg",
    },
    broth: {
      name: "Broth Base",
      price: 8000, // Rp 8,000 per liter
      quantity: 5, // liters
      unit: "L",
    },
    spices: {
      name: "Spices",
      price: 10000, // Rp 10,000 per pack
      quantity: 2, // packs
      unit: "pack",
    },
    vegetables: {
      name: "Vegetables",
      price: 6000, // Rp 6,000 per kg
      quantity: 1, // kg
      unit: "kg",
    },
    tea: {
      name: "Tea Leaves",
      price: 15000, // Rp 15,000 per pack
      quantity: 1, // pack
      unit: "pack",
    },
    coffee: {
      name: "Coffee Beans",
      price: 25000, // Rp 25,000 per kg
      quantity: 0.5, // kg
      unit: "kg",
    },
    sugar: {
      name: "Sugar",
      price: 8000, // Rp 8,000 per kg
      quantity: 1, // kg
      unit: "kg",
    },
    milk: {
      name: "Condensed Milk",
      price: 9000, // Rp 9,000 per can
      quantity: 2, // cans
      unit: "can",
    },
    syrup: {
      name: "Flavored Syrup",
      price: 18000, // Rp 18,000 per bottle
      quantity: 1, // bottle
      unit: "bottle",
    }
  },
  recipes: {
    // Food category
    regular: {
      name: "Regular Bakso",
      description: "Standard bakso with beef meatballs and noodles",
      ingredients: {
        meat: 0.1, // 100g of meat per serving
        noodles: 0.1, // 100g of noodles per serving
        broth: 0.3, // 300ml of broth per serving
        spices: 0.05, // 5% of a spice pack per serving
        vegetables: 0.05, // 50g of vegetables per serving
      },
      baseAppeal: 3.0,
      category: MenuCategory.Food,
      isAvailable: true
    },
    special: {
      name: "Special Bakso",
      description: "Premium bakso with extra meat and special spices",
      ingredients: {
        meat: 0.15, // 150g of meat per serving
        noodles: 0.1, // 100g of noodles per serving
        broth: 0.3, // 300ml of broth per serving
        spices: 0.1, // 10% of a spice pack per serving
        vegetables: 0.08, // 80g of vegetables per serving
      },
      baseAppeal: 4.0,
      category: MenuCategory.Food,
      isAvailable: true
    },
    super: {
      name: "Super Bakso",
      description: "The ultimate bakso experience with premium ingredients",
      ingredients: {
        meat: 0.25, // 250g of meat per serving
        noodles: 0.15, // 150g of noodles per serving
        broth: 0.4, // 400ml of broth per serving
        spices: 0.15, // 15% of a spice pack per serving
        vegetables: 0.1, // 100g of vegetables per serving
      },
      baseAppeal: 5.0,
      category: MenuCategory.Food,
      isAvailable: false
    },
    
    // Drinks category
    tea: {
      name: "Es Teh",
      description: "Classic sweet iced tea",
      ingredients: {
        tea: 0.05, // 5% of a tea pack per serving
        sugar: 0.02, // 20g of sugar per serving
      },
      baseAppeal: 2.5,
      category: MenuCategory.Drink,
      isAvailable: false
    },
    coffee: {
      name: "Es Kopi",
      description: "Refreshing iced coffee with condensed milk",
      ingredients: {
        coffee: 0.02, // 20g of coffee per serving
        sugar: 0.01, // 10g of sugar per serving
        milk: 0.1, // 10% of a can per serving
      },
      baseAppeal: 3.0,
      category: MenuCategory.Drink,
      isAvailable: false
    },
    syrupDrink: {
      name: "Es Sirup",
      description: "Sweet flavored drink with ice",
      ingredients: {
        syrup: 0.05, // 5% of a bottle per serving
        sugar: 0.01, // 10g of sugar per serving
      },
      baseAppeal: 2.0,
      category: MenuCategory.Drink,
      isAvailable: false
    },
    
    // Side dishes
    friedWontons: {
      name: "Pangsit Goreng",
      description: "Crispy fried wontons as a side dish",
      ingredients: {
        meat: 0.05, // 50g of meat per serving
        spices: 0.03, // 3% of a spice pack per serving
        vegetables: 0.02, // 20g of vegetables per serving
      },
      baseAppeal: 3.5,
      category: MenuCategory.Side,
      isAvailable: false
    }
  },
  upgrades: {
    
  },
  activeRecipe: "regular",
  totalSales: 0,
  customersServed: 0,
  customerFeedback: [],
  dailyStats: {
    sales: 0,
    revenue: 0,
    expenses: 0,
    profit: 0,
    itemsSold: {}
  },
  menuPrices: {
    regular: 15000,
    special: 20000,
    super: 25000,
    tea: 5000,
    coffee: 8000,
    syrupDrink: 6000,
    friedWontons: 10000
  }
}

export const defaultGameEvents = [
  {
    type: "supply_shortage",
    message: "There's a shortage of beef in the market. Prices have increased!",
    effect: (state: GameState) => {
      state.ingredients.meat.price *= 1.5;
      return state;
    },
  },
  {
    type: "food_festival",
    message: "There's a food festival in town! More customers are coming to try your bakso.",
    effect: (state: GameState) => {
      state.reputation += 0.5;
      return state;
    },
  },
  {
    type: "competitor",
    message: "A new bakso stall opened nearby. Some customers are trying it out.",
    effect: (state: GameState) => {
      state.reputation = Math.max(1, state.reputation - 0.3);
      return state;
    },
  },
  {
    type: "good_review",
    message: "A food blogger gave your bakso a great review! Your reputation has increased.",
    effect: (state: GameState) => {
      state.reputation = Math.min(5, state.reputation + 0.7);
      return state;
    },
  },
  {
    type: "drink_trend",
    message: "Iced drinks are trending in this hot weather! Drink sales may increase.",
    effect: (state: GameState) => {
      // No direct effect, just a hint to the player
      return state;
    },
  },
  {
    type: "sugar_price_increase",
    message: "Sugar prices have increased due to import restrictions.",
    effect: (state: GameState) => {
      if (state.ingredients.sugar) {
        state.ingredients.sugar.price *= 1.4;
      }
      return state;
    },
  }
];

export const CUSTOMER_GENERATION_RATE = 5000 // ms between customer generation
export const BASE_CUSTOMERS_PER_DAY = 20
export const DAY_LENGTH = 60000 // 1 minute per game day

// Customer generation constants
export const AVERAGE_REPUTATION = 3.0 // Used as baseline for reputation calculations
export const BASE_PRICE = 15000 // Base price for price sensitivity calculations
export const POSITIVE_FEEDBACK_CHANCE = 0.3 // Chance of customer giving positive feedback after purchase
export const QUEUE_PATIENCE_UPDATE_INTERVAL = 500 // ms between patience updates
export const CUSTOMER_ABANDONMENT_REPUTATION_PENALTY = 0.05 // Reputation loss when customer abandons

// Customer processing constants
export const CUSTOMER_SERVING_BASE_DELAY = 1500 // Base delay in ms between serving customers
export const CUSTOMER_SERVING_RANDOM_DELAY = 1000 // Additional random delay in ms between serving customers

// Reputation calculation constants
export const SALES_TARGET_RATIO = 0.5 // Target ratio of sales to potential customers
export const REPUTATION_ADJUSTMENT_FACTOR = 0.2 // How much reputation changes based on sales ratio

// Weather feedback messages
export const WEATHER_MESSAGES = {
  sunny: "It's a sunny day! More customers are out and about.",
  rainy: "It's raining today. Fewer customers are expected.",
  cloudy: "It's a cloudy day. Business should be steady."
}

// Out of ingredients messages
export const OUT_OF_STOCK_MESSAGE = "You've run out of ingredients to make more bakso!"
export const INSUFFICIENT_INGREDIENTS_MESSAGE = "You don't have enough ingredients to start the day!"
