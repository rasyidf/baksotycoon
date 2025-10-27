"use client"

import type React from "react"

import { useGameEngine } from "@/game/context/GameContext"
import { formatCurrency } from "@/utils"

const Dashboard: React.FC = () => {
  const { gameEngine, gameState } = useGameEngine()

  if (!gameState) return null

  const handleStartDay = () => {
    if (gameEngine) {
      gameEngine.startDay()
    }
  }

  const handleEndDay = () => {
    if (gameEngine) {
      gameEngine.endDay()
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl text-yellow-400 mb-4 pixel-text">DASHBOARD</h2>

      {/* Day controls */}
      <div className="bg-gray-800 p-4 border-4 border-yellow-800 pixel-border">
        <h3 className="text-lg text-yellow-400 mb-2 pixel-text">DAY {gameState.day}</h3>
        <div className="flex space-x-4">
          <button
            onClick={handleStartDay}
            disabled={gameState.dayInProgress}
            className={`px-4 py-2 ${
              gameState.dayInProgress
                ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                : "bg-green-600 text-black hover:bg-green-500"
            } pixel-border`}
          >
            START DAY
          </button>
          <button
            onClick={handleEndDay}
            disabled={!gameState.dayInProgress}
            className={`px-4 py-2 ${
              !gameState.dayInProgress
                ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                : "bg-red-600 text-white hover:bg-red-500"
            } pixel-border`}
          >
            END DAY
          </button>
        </div>
      </div>

      {/* Daily stats */}
      <div className="bg-gray-800 p-4 border-4 border-yellow-800 pixel-border">
        <h3 className="text-lg text-yellow-400 mb-2 pixel-text">DAILY STATS</h3>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-gray-700 p-2 pixel-border">
            <div className="text-gray-400">Sales</div>
            <div className="text-white">{gameState.dailyStats.sales}</div>
          </div>
          <div className="bg-gray-700 p-2 pixel-border">
            <div className="text-gray-400">Revenue</div>
            <div className="text-white">{formatCurrency(gameState.dailyStats.revenue)}</div>
          </div>
          <div className="bg-gray-700 p-2 pixel-border">
            <div className="text-gray-400">Expenses</div>
            <div className="text-white">{formatCurrency(gameState.dailyStats.expenses)}</div>
          </div>
          <div className="bg-gray-700 p-2 pixel-border">
            <div className="text-gray-400">Profit</div>
            <div className={`${gameState.dailyStats.profit >= 0 ? "text-green-400" : "text-red-400"}`}>
              {formatCurrency(gameState.dailyStats.profit)}
            </div>
          </div>
        </div>
      </div>

      {/* Total stats */}
      <div className="bg-gray-800 p-4 border-4 border-yellow-800 pixel-border">
        <h3 className="text-lg text-yellow-400 mb-2 pixel-text">TOTAL STATS</h3>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-gray-700 p-2 pixel-border">
            <div className="text-gray-400">Total Sales</div>
            <div className="text-white">{gameState.totalSales}</div>
          </div>
          <div className="bg-gray-700 p-2 pixel-border">
            <div className="text-gray-400">Customers Served</div>
            <div className="text-white">{gameState.customersServed}</div>
          </div>
          <div className="bg-gray-700 p-2 pixel-border">
            <div className="text-gray-400">Reputation</div>
            <div className="text-white">★ {gameState.reputation.toFixed(1)}/5.0</div>
          </div>
          <div className="bg-gray-700 p-2 pixel-border">
            <div className="text-gray-400">Money</div>
            <div className="text-white">{formatCurrency(gameState.money)}</div>
          </div>
        </div>
      </div>

      {/* Customer feedback */}
      <div className="bg-gray-800 p-4 border-4 border-yellow-800 pixel-border">
        <h3 className="text-lg text-yellow-400 mb-2 pixel-text">CUSTOMER FEEDBACK</h3>
        {gameState.customerFeedback.length === 0 ? (
          <div className="text-gray-400 italic">No feedback yet</div>
        ) : (
          <div className="space-y-2">
            {gameState.customerFeedback.map((feedback, index) => (
              <div key={index} className="bg-gray-700 p-2 text-sm pixel-border">
                {feedback}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
