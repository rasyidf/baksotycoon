"use client"

import type React from "react"

import { useGameEngine } from "@/game/context/GameContext"
import { formatCurrency } from "@/utils"
import { UpgradeCategory } from "@/game/types"

const Upgrades: React.FC = () => {
  const { gameEngine, gameState } = useGameEngine()

  if (!gameState) return null

  const handleBuyUpgrade = (upgradeId: string) => {
    if (gameEngine) {
      gameEngine.buyUpgrade(upgradeId)
    }
  }

  const getUpgradesByCategory = (category: UpgradeCategory) => {
    return Object.entries(gameState.upgrades || {})
      .filter(([_, upgrade]) => upgrade.category === category)
      .map(([id, upgrade]) => ({ id, ...upgrade }))
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl text-yellow-400 mb-4 pixel-text">UPGRADES</h2>

      {/* Tool upgrades */}
      <div className="bg-gray-800 p-4 border-4 border-yellow-800 pixel-border">
        <h3 className="text-lg text-yellow-400 mb-2 pixel-text">TOOLS & EQUIPMENT</h3>
        {getUpgradesByCategory(UpgradeCategory.Tool).length === 0 ? (
          <div className="text-gray-400 italic">No tool upgrades available yet</div>
        ) : (
          <div className="space-y-2">
            {getUpgradesByCategory(UpgradeCategory.Tool).map((upgrade) => (
              <div key={upgrade.id} className="bg-gray-700 p-3 pixel-border">
                <div className="flex justify-between items-center mb-1">
                  <div className="text-white font-bold">{upgrade.name}</div>
                  <div
                    className={`px-2 py-1 text-xs ${
                      upgrade.purchased ? "bg-green-600 text-black" : "bg-blue-600 text-white"
                    } pixel-border`}
                  >
                    {upgrade.purchased ? "PURCHASED" : formatCurrency(upgrade.price)}
                  </div>
                </div>
                <div className="text-sm text-gray-400 mb-2">{upgrade.description}</div>
                <div className="text-xs text-yellow-400 mb-2">
                  Effect: +{upgrade.effect.value} {upgrade.effect.type}
                </div>
                {!upgrade.purchased && (
                  <button
                    onClick={() => handleBuyUpgrade(upgrade.id)}
                    disabled={gameState.money < upgrade.price}
                    className={`w-full px-2 py-1 ${
                      gameState.money < upgrade.price
                        ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                        : "bg-yellow-600 text-black hover:bg-yellow-500"
                    } pixel-border`}
                  >
                    BUY UPGRADE
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ingredient upgrades */}
      <div className="bg-gray-800 p-4 border-4 border-yellow-800 pixel-border">
        <h3 className="text-lg text-yellow-400 mb-2 pixel-text">INGREDIENT QUALITY</h3>
        {getUpgradesByCategory(UpgradeCategory.Ingredient).length === 0 ? (
          <div className="text-gray-400 italic">No ingredient upgrades available yet</div>
        ) : (
          <div className="space-y-2">
            {getUpgradesByCategory(UpgradeCategory.Ingredient).map((upgrade) => (
              <div key={upgrade.id} className="bg-gray-700 p-3 pixel-border">
                <div className="flex justify-between items-center mb-1">
                  <div className="text-white font-bold">{upgrade.name}</div>
                  <div
                    className={`px-2 py-1 text-xs ${
                      upgrade.purchased ? "bg-green-600 text-black" : "bg-blue-600 text-white"
                    } pixel-border`}
                  >
                    {upgrade.purchased ? "PURCHASED" : formatCurrency(upgrade.price)}
                  </div>
                </div>
                <div className="text-sm text-gray-400 mb-2">{upgrade.description}</div>
                <div className="text-xs text-yellow-400 mb-2">
                  Effect: +{upgrade.effect.value} {upgrade.effect.type}
                </div>
                {!upgrade.purchased && (
                  <button
                    onClick={() => handleBuyUpgrade(upgrade.id)}
                    disabled={gameState.money < upgrade.price}
                    className={`w-full px-2 py-1 ${
                      gameState.money < upgrade.price
                        ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                        : "bg-yellow-600 text-black hover:bg-yellow-500"
                    } pixel-border`}
                  >
                    BUY UPGRADE
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Location upgrades */}
      <div className="bg-gray-800 p-4 border-4 border-yellow-800 pixel-border">
        <h3 className="text-lg text-yellow-400 mb-2 pixel-text">LOCATION UPGRADES</h3>
        {getUpgradesByCategory(UpgradeCategory.Location).length === 0 ? (
          <div className="text-gray-400 italic">No location upgrades available yet</div>
        ) : (
          <div className="space-y-2">
            {getUpgradesByCategory(UpgradeCategory.Location).map((upgrade) => (
              <div key={upgrade.id} className="bg-gray-700 p-3 pixel-border">
                <div className="flex justify-between items-center mb-1">
                  <div className="text-white font-bold">{upgrade.name}</div>
                  <div
                    className={`px-2 py-1 text-xs ${
                      upgrade.purchased ? "bg-green-600 text-black" : "bg-blue-600 text-white"
                    } pixel-border`}
                  >
                    {upgrade.purchased ? "PURCHASED" : formatCurrency(upgrade.price)}
                  </div>
                </div>
                <div className="text-sm text-gray-400 mb-2">{upgrade.description}</div>
                <div className="text-xs text-yellow-400 mb-2">
                  Effect: +{upgrade.effect.value} {upgrade.effect.type}
                </div>
                {!upgrade.purchased && (
                  <button
                    onClick={() => handleBuyUpgrade(upgrade.id)}
                    disabled={gameState.money < upgrade.price}
                    className={`w-full px-2 py-1 ${
                      gameState.money < upgrade.price
                        ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                        : "bg-yellow-600 text-black hover:bg-yellow-500"
                    } pixel-border`}
                  >
                    BUY UPGRADE
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Upgrades
