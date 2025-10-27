import type { Customer, GameState, CustomerVisual, Upgrade, WeatherEffect, MenuCategory, Location, Equipment, IngredientUpgrade } from "../types";

/**
 * Game event types for type safety in the event system
 */
export interface GameEvents {
  // Game state events
  "state:pause": boolean;
  "state:update": GameState;
  "state:day:start": GameState;
  "state:day:end": GameState;
  "state:day:progress": number;
  "state:price:change": number;
  "state:money:change": { amount: number; newTotal: number };
  "state:reputation:change": { amount: number; newRating: number };
  
  // Customer events
  "customer:generated": Customer;
  "customer:arrived": Customer;
  "customer:purchase": { customer: Customer; price: number; quality: number };
  "customer:reject": { customer: Customer; price: number; quality: number };
  "customer:feedback": { customer: Customer; message: string };
  "customer:leave": { customer: Customer };
  "customers:update": CustomerVisual[];
  // New queue and patience events
  "customer:queue": { customer: Customer; position: number };
  "customer:served": { customer: Customer; willBuy: boolean };
  "customer:patience:change": { 
    customerId: string; 
    currentPatience: number; 
    maxPatience: number;
    patiencePercentage: number;
  };
  "customer:abandon": { customer: Customer };
  
  // Resource events
  "resource:ingredient:used": { ingredientId: string; amount: number; remaining: number };
  "resource:ingredient:purchased": { ingredientId: string; amount: number; cost: number };
  "resource:outOfStock": { ingredientId: string };
  
  // Upgrade events
  "upgrade:purchased": { upgradeId: string; upgrade: Upgrade };
  "upgrade:applied": { upgradeId: string; effect: any };
  
  // Recipe events
  "recipe:update": { recipeId: string; ingredients: Record<string, number> };
  "recipe:changed": { recipeId: string };
  "recipe:quality:calculated": { recipeId: string; quality: number };
  "recipe:ingredients:updated": { recipeId: string; ingredients: Record<string, number> }; // New: Update recipe ingredients
  
  // Menu events
  "menu:item:added": { recipeId: string; category: MenuCategory }; // New: Add item to menu
  "menu:item:removed": { recipeId: string }; // New: Remove item from menu
  "menu:price:changed": { recipeId: string; price: number }; // New: Change menu item price
  "menu:category:updated": { category: MenuCategory; items: string[] }; // New: Update all items in category
  
  // Weather events
  "weather:change": { weather: WeatherEffect };
  
  // Game events
  "event:occurred": { type: string; message: string };
  "error": { message: string; code?: string };

  // Store events - location related
  "store:location:active": { locationId: string };
  "store:location:purchased": { locationId: string; cost: number };
  "store:location:rented": { locationId: string; cost: number };
  "store:location:unlocked": { locationId: string };
  
  // Store events - equipment related
  "store:equipment:purchased": { equipmentId: string; cost: number };
  "store:equipment:installed": { equipmentId: string; locationId: string };
  "store:equipment:uninstalled": { equipmentId: string };
  
  // Store events - ingredient upgrade related
  "store:ingredient:upgraded": { upgradeId: string; cost: number };
  
  // Store events - expenses related
  "store:expenses:applied": { rent: number; maintenance: number; total: number };

  // Franchise events
  "franchise:location:unlocked": Location;
  "franchise:location:changed": string;
  "franchise:upgraded": { type: string; newLevel: number };
  "franchise:revenue:collected": number;
  "franchise:reputation:changed": number;
}