"use client"

// This file centralizes all game asset URLs for easier management and preloading

// Game sprite URLs
export const gameAssets = {
  // Background and environment
  background: "/assets/background.png",
  // backgroundTile: "/assets/background-tile.png",
  // locationTile: "/assets/location-tile.png",
  
  // // Stall and cooking equipment
  baksoStall: "/assets/bakso-stall.png",
  // cookingPot: "/assets/cooking-pot.png",
  // pot: "/assets/pot.png",
  // stove: "/assets/stove.png",
  // steam: "/assets/steam.png",
  
  // // Characters
  player: "/assets/player.png",
  // playerCooking: "/assets/player-cooking.png",
  // customer1: "/assets/customer1.png",
  // customer2: "/assets/customer2.png",
  // customer3: "/assets/customer3.png",
  // customerSprites: "/assets/customer-sprites.png",
  
  // // Food and items
  // bowl: "/assets/bowl.png",
  // baksoBowl: "/assets/bakso-bowl.png",
  
  // // UI elements
  // speechBubble: "/assets/speech-bubble.png",
  uiPanel: "/assets/ui-panel.png"
}

// Helper function to preload all game assets
// Returns a promise that resolves when all assets are loaded
export function preloadGameAssets(): Promise<void> {
  const assetUrls = Object.values(gameAssets)
  let loadedCount = 0
  const totalAssets = assetUrls.length
  
  return new Promise((resolve, reject) => {
    // If no assets to load, resolve immediately
    if (totalAssets === 0) {
      resolve()
      return
    }
    
    // Load each asset
    assetUrls.forEach(url => {
      const img = new Image()
      img.crossOrigin = "anonymous"
      
      img.onload = () => {
        loadedCount++
        // Once all assets are loaded, resolve the promise
        if (loadedCount === totalAssets) {
          resolve()
        }
      }
      
      img.onerror = (err) => {
        console.error(`Failed to load asset: ${url}`, err)
        loadedCount++
        // Continue even if some assets fail to load
        if (loadedCount === totalAssets) {
          resolve()
        }
      }
      
      img.src = url
    })
  })
}

// Export a version with loading progress for UI integration
export function preloadGameAssetsWithProgress(
  onProgress: (progress: number) => void
): Promise<void> {
  const assetUrls = Object.values(gameAssets)
  let loadedCount = 0
  const totalAssets = assetUrls.length
  
  return new Promise((resolve, reject) => {
    // If no assets to load, resolve immediately
    if (totalAssets === 0) {
      onProgress(1)
      resolve()
      return
    }
    
    console.log(`Starting to load ${totalAssets} assets...`)
    
    // Load each asset
    assetUrls.forEach(url => {
      const img = new Image()
      img.crossOrigin = "anonymous"
      
      img.onload = () => {
        loadedCount++
        console.log(`Loaded asset (${loadedCount}/${totalAssets}): ${url}`)
        onProgress(loadedCount / totalAssets)
        
        // Once all assets are loaded, resolve the promise
        if (loadedCount === totalAssets) {
          resolve()
        }
      }
      
      img.onerror = (err) => {
        console.error(`Failed to load asset: ${url}`, err)
        loadedCount++
        onProgress(loadedCount / totalAssets)
        
        // Continue even if some assets fail to load
        if (loadedCount === totalAssets) {
          resolve()
        }
      }
      
      img.src = url
    })
  })
}