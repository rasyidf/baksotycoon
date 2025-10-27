"use client"

import type React from "react"

import { useGameEngine } from "@/game/context/GameContext"
import { formatCurrency } from "@/utils"

const StatusBar: React.FC = () => {
  const { gameState } = useGameEngine()

  if (!gameState) return null

  return (
    <div className="flex justify-between items-center bg-gray-800 p-2 border-b-4 border-yellow-800 pixel-border">
      <div className="flex items-center">
        <div className="bg-yellow-600 text-black px-2 py-1 mr-2 pixel-border">DAY {gameState.day}</div>
        {gameState.dayInProgress && <div className="bg-green-600 text-black px-2 py-1 pixel-border">IN PROGRESS</div>}
      </div>
      <div className="flex items-center space-x-4">
        <div className="flex items-center">
          <span className="text-yellow-400 mr-1">Rp</span>
          <span>{formatCurrency(gameState.money)}</span>
        </div>
        <div className="flex items-center">
          <span className="text-yellow-400 mr-1">★</span>
          <span>{gameState.reputation.toFixed(1)}</span>
        </div>
      </div>
    </div>
  )
}

export default StatusBar
