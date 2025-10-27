"use client"

import type React from "react"

import { useState } from "react"
import { useGameEngine } from "@/game/context/GameContext"
import { formatCurrency } from "@/utils"

const Inventory: React.FC = () => {
  const { gameEngine, gameState } = useGameEngine()
  const [purchaseAmounts, setPurchaseAmounts] = useState<Record<string, number>>({})

  if (!gameState) return null

  const handlePurchaseChange = (ingredientId: string, amount: number) => {
    setPurchaseAmounts({
      ...purchaseAmounts,
      [ingredientId]: Math.max(0, amount),
    })
  }

  const handlePurchase = (ingredientId: string) => {
    if (gameEngine && purchaseAmounts[ingredientId]) {
      gameEngine.buyIngredient(ingredientId, purchaseAmounts[ingredientId])
      // Reset purchase amount after buying
      setPurchaseAmounts({
        ...purchaseAmounts,
        [ingredientId]: 0,
      })
    }
  }

  const calculateTotalCost = (ingredientId: string): number => {
    const amount = purchaseAmounts[ingredientId] || 0
    const price = gameState.ingredients[ingredientId].price
    return amount * price
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl text-yellow-400 mb-4 pixel-text">INVENTORY</h2>

      <div className="bg-gray-800 p-4 border-4 border-yellow-800 pixel-border">
        <h3 className="text-lg text-yellow-400 mb-2 pixel-text">INGREDIENTS</h3>
        <div className="space-y-2">
          {Object.entries(gameState.ingredients).map(([id, ingredient]) => (
            <div key={id} className="bg-gray-700 p-3 pixel-border">
              <div className="flex justify-between items-center mb-2">
                <div className="text-white">{ingredient.name}</div>
                <div className="text-yellow-400">
                  {ingredient.quantity.toFixed(2)} {ingredient.unit}
                </div>
              </div>
              <div className="flex justify-between items-center mb-2">
                <div className="text-gray-400">
                  Price: {formatCurrency(ingredient.price)}/{ingredient.unit}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={purchaseAmounts[id] || 0}
                  onChange={(e) => handlePurchaseChange(id, Number.parseFloat(e.target.value))}
                  className="bg-gray-900 text-white px-2 py-1 w-20 pixel-border"
                />
                <span className="text-gray-400">{ingredient.unit}</span>
                <div className="flex-1 text-right text-yellow-400">{formatCurrency(calculateTotalCost(id))}</div>
                <button
                  onClick={() => handlePurchase(id)}
                  disabled={!purchaseAmounts[id]}
                  className={`px-3 py-1 ${
                    !purchaseAmounts[id]
                      ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                      : "bg-yellow-600 text-black hover:bg-yellow-500"
                  } pixel-border`}
                >
                  BUY
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Inventory
