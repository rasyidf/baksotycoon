"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useGameEngine } from "@/game/context/GameContext"
import { formatCurrency } from "@/utils"

const Recipes: React.FC = () => {
  const { gameEngine, gameState } = useGameEngine()
  const [selectedRecipe, setSelectedRecipe] = useState<string>("")
  const [ingredientAmounts, setIngredientAmounts] = useState<Record<string, number>>({})
  const [recipeQuality, setRecipeQuality] = useState<number>(0)

  useEffect(() => {
    if (gameState && !selectedRecipe) {
      setSelectedRecipe(gameState.activeRecipe)
    }
  }, [gameState, selectedRecipe])

  useEffect(() => {
    if (gameState && selectedRecipe) {
      const recipe = gameState.recipes[selectedRecipe]
      if (recipe) {
        setIngredientAmounts({ ...recipe.ingredients })

        // Calculate recipe quality
        if (gameEngine) {
          const quality = gameEngine.calculateRecipeQuality(gameState, selectedRecipe)
          setRecipeQuality(quality)
        }
      }
    }
  }, [gameState, selectedRecipe, gameEngine])

  if (!gameState) return null

  const handleRecipeSelect = (recipeId: string) => {
    setSelectedRecipe(recipeId)
  }

  const handleIngredientChange = (ingredientId: string, amount: number) => {
    setIngredientAmounts({
      ...ingredientAmounts,
      [ingredientId]: Math.max(0, amount),
    })
  }

  const handleSaveRecipe = () => {
    if (gameEngine && selectedRecipe) {
      gameEngine.setRecipe(selectedRecipe, ingredientAmounts)
    }
  }

  const calculateRecipeCost = (): number => {
    let cost = 0
    for (const [ingredientId, amount] of Object.entries(ingredientAmounts)) {
      const ingredient = gameState.ingredients[ingredientId]
      if (ingredient) {
        cost += ingredient.price * amount
      }
    }
    return cost
  }

  const calculateProfitMargin = (): number => {
    const cost = calculateRecipeCost()
    const price = gameState.menuPrices[selectedRecipe] || gameState.currentPrice
    if (cost === 0 || price === 0) return 0
    return ((price - cost) / price) * 100
  }

  const renderQualityStars = (quality: number) => {
    const fullStars = Math.floor(quality)
    const hasHalfStar = quality % 1 >= 0.5
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0)

    return (
      <div className="flex">
        {[...Array(fullStars)].map((_, i) => (
          <span key={`full-${i}`} className="text-yellow-400">
            ★
          </span>
        ))}
        {hasHalfStar && <span className="text-yellow-400">✦</span>}
        {[...Array(emptyStars)].map((_, i) => (
          <span key={`empty-${i}`} className="text-gray-600">
            ★
          </span>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl text-yellow-400 mb-4 pixel-text">RECIPES</h2>

      {/* Recipe selection */}
      <div className="bg-gray-800 p-4 border-4 border-yellow-800 pixel-border">
        <h3 className="text-lg text-yellow-400 mb-2 pixel-text">SELECT RECIPE</h3>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(gameState.recipes).map(([id, recipe]) => (
            <button
              key={id}
              onClick={() => handleRecipeSelect(id)}
              className={`p-2 text-left ${
                selectedRecipe === id ? "bg-yellow-600 text-black" : "bg-gray-700 text-white hover:bg-gray-600"
              } pixel-border`}
            >
              <div className="font-bold">{recipe.name}</div>
              <div className="text-xs">{recipe.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Recipe details */}
      {selectedRecipe && gameState.recipes[selectedRecipe] && (
        <div className="bg-gray-800 p-4 border-4 border-yellow-800 pixel-border">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg text-yellow-400 pixel-text">{gameState.recipes[selectedRecipe].name}</h3>
            <div className="flex items-center">
              <span className="text-gray-400 mr-2">Quality:</span>
              {renderQualityStars(recipeQuality)}
            </div>
          </div>

          <div className="mb-4">
            <div className="text-gray-400 mb-1">Description:</div>
            <div className="bg-gray-700 p-2 pixel-border">{gameState.recipes[selectedRecipe].description}</div>
          </div>

          <div className="mb-4">
            <div className="text-gray-400 mb-1">Ingredients:</div>
            <div className="space-y-2">
              {Object.entries(ingredientAmounts).map(([ingredientId, amount]) => {
                const ingredient = gameState.ingredients[ingredientId]
                if (!ingredient) return null

                return (
                  <div key={ingredientId} className="flex items-center bg-gray-700 p-2 pixel-border">
                    <div className="flex-1">{ingredient.name}</div>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={amount}
                      onChange={(e) => handleIngredientChange(ingredientId, Number.parseFloat(e.target.value))}
                      className="bg-gray-900 text-white px-2 py-1 w-20 mr-2 pixel-border"
                    />
                    <span className="text-gray-400">{ingredient.unit}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-4">
            <div className="bg-gray-700 p-2 pixel-border">
              <div className="text-gray-400">Cost per serving:</div>
              <div className="text-white">{formatCurrency(calculateRecipeCost())}</div>
            </div>
            <div className="bg-gray-700 p-2 pixel-border">
              <div className="text-gray-400">Profit margin:</div>
              <div className="text-white">{calculateProfitMargin().toFixed(1)}%</div>
            </div>
          </div>

          <button
            onClick={handleSaveRecipe}
            className="w-full px-4 py-2 bg-green-600 text-black hover:bg-green-500 pixel-border"
          >
            SAVE RECIPE
          </button>
        </div>
      )}
    </div>
  )
}

export default Recipes
