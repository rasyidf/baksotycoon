"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useGameEngine } from "@/game/context/GameContext"
import { MenuCategory } from "@/game/types"

const Menu: React.FC = () => {
  const { gameEngine, gameState } = useGameEngine()
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>(MenuCategory.Food)
  const [menuPrices, setMenuPrices] = useState<Record<string, number>>({})

  useEffect(() => {
    if (gameState) {
      setMenuPrices({ ...gameState.menuPrices })
    }
  }, [gameState])

  if (!gameState) return null

  const handlePriceChange = (recipeId: string, price: number) => {
    setMenuPrices({
      ...menuPrices,
      [recipeId]: Math.max(5000, Math.min(30000, price)),
    })
  }

  const handleSavePrice = (recipeId: string) => {
    if (gameEngine && menuPrices[recipeId]) {
      gameEngine.setMenuItemPrice(recipeId, menuPrices[recipeId])
    }
  }

  const handleAddToMenu = (recipeId: string) => {
    if (gameEngine) {
      gameEngine.addMenuItem(recipeId)
    }
  }

  const handleRemoveFromMenu = (recipeId: string) => {
    if (gameEngine) {
      gameEngine.removeMenuItem(recipeId)
    }
  }

  const getRecipesByCategory = (category: MenuCategory) => {
    return Object.entries(gameState.recipes)
      .filter(([_, recipe]) => recipe.category === category)
      .map(([id, recipe]) => ({ id, ...recipe }))
  }

  const calculateProfitMargin = (recipeId: string): number => {
    if (gameEngine) {
      return gameEngine.calculateProfitMargin(recipeId)
    }
    return 0
  }

  const hasEnoughIngredients = (recipeId: string): boolean => {
    if (gameEngine) {
      return gameEngine.hasEnoughIngredientsForRecipe(recipeId)
    }
    return false
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl text-yellow-400 mb-4 pixel-text">MENU</h2>

      {/* Category selection */}
      <div className="bg-gray-800 p-4 border-4 border-yellow-800 pixel-border">
        <h3 className="text-lg text-yellow-400 mb-2 pixel-text">CATEGORIES</h3>
        <div className="flex space-x-2">
          {Object.values(MenuCategory).map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1 ${
                selectedCategory === category ? "bg-yellow-600 text-black" : "bg-gray-700 text-white hover:bg-gray-600"
              } pixel-border`}
            >
              {category.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Menu items */}
      <div className="bg-gray-800 p-4 border-4 border-yellow-800 pixel-border">
        <h3 className="text-lg text-yellow-400 mb-2 pixel-text">{selectedCategory.toUpperCase()} ITEMS</h3>
        <div className="space-y-3">
          {getRecipesByCategory(selectedCategory).map((recipe) => (
            <div key={recipe.id} className="bg-gray-700 p-3 pixel-border">
              <div className="flex justify-between items-center mb-2">
                <div className="text-white font-bold">{recipe.name}</div>
                <div
                  className={`px-2 py-1 text-xs ${
                    recipe.isAvailable ? "bg-green-600 text-black" : "bg-red-600 text-white"
                  } pixel-border`}
                >
                  {recipe.isAvailable ? "ON MENU" : "NOT AVAILABLE"}
                </div>
              </div>
              <div className="text-sm text-gray-400 mb-2">{recipe.description}</div>

              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="bg-gray-800 p-2 pixel-border">
                  <div className="text-gray-400 text-xs">Profit Margin:</div>
                  <div className="text-white">{calculateProfitMargin(recipe.id).toFixed(1)}%</div>
                </div>
                <div className="bg-gray-800 p-2 pixel-border">
                  <div className="text-gray-400 text-xs">Ingredients:</div>
                  <div className={`text-xs ${hasEnoughIngredients(recipe.id) ? "text-green-400" : "text-red-400"}`}>
                    {hasEnoughIngredients(recipe.id) ? "Available" : "Insufficient"}
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <div className="text-gray-400">Price:</div>
                <input
                  type="number"
                  min="5000"
                  max="30000"
                  step="1000"
                  value={menuPrices[recipe.id] || 0}
                  onChange={(e) => handlePriceChange(recipe.id, Number.parseInt(e.target.value))}
                  className="bg-gray-900 text-white px-2 py-1 w-24 pixel-border"
                />
                <button
                  onClick={() => handleSavePrice(recipe.id)}
                  className="px-2 py-1 bg-blue-600 text-white hover:bg-blue-500 pixel-border"
                >
                  SET
                </button>
                <div className="flex-1"></div>
                {recipe.isAvailable ? (
                  <button
                    onClick={() => handleRemoveFromMenu(recipe.id)}
                    className="px-2 py-1 bg-red-600 text-white hover:bg-red-500 pixel-border"
                  >
                    REMOVE
                  </button>
                ) : (
                  <button
                    onClick={() => handleAddToMenu(recipe.id)}
                    disabled={!hasEnoughIngredients(recipe.id)}
                    className={`px-2 py-1 ${
                      !hasEnoughIngredients(recipe.id)
                        ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                        : "bg-green-600 text-black hover:bg-green-500"
                    } pixel-border`}
                  >
                    ADD TO MENU
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Menu
