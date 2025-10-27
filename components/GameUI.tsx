"use client"

import { useState } from "react"
import StatusBar from "./StatusBar"
import TabNavigation from "./TabNavigation"
import Dashboard from "./Dashboard"
import Inventory from "./Inventory"
import Menu from "./Menu"
import Recipes from "./Recipes"
import Upgrades from "./Upgrades"
import GameCanvas from "./GameCanvas"
import { useGameEngine } from "@/game/context/GameContext"

type Tab = "dashboard" | "inventory" | "menu" | "recipes" | "upgrades"

export default function GameUI() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard")
  const { gameEngine, gameState } = useGameEngine()

  // Guard against null gameEngine
  if (!gameEngine || !gameState) {
    return (
      <div className="flex items-center justify-center h-screen bg-red-900 text-white">
        <p>Game engine not initialized</p>
      </div>
    )
  }

  // Render the appropriate tab based on selection
  const renderTabContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard />
      case "inventory":
        return <Inventory />
      case "menu":
        return <Menu />
      case "recipes":
        return <Recipes />
      case "upgrades":
        return <Upgrades />
      default:
        return <Dashboard />
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-800 text-white">
      {/* Status bar at top */}
      <div className="bg-gray-900 p-2 border-b border-gray-700">
        <StatusBar />
      </div>

      {/* Main content area */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Game canvas on the left */}
        <div className="w-full md:w-2/3 h-1/3 md:h-full overflow-hidden">
          <GameCanvas />
        </div>

        {/* UI panels on the right */}
        <div className="w-full md:w-1/3 h-2/3 md:h-full overflow-hidden border-l border-t border-gray-700 bg-gray-850">
          {/* Tab content */}
          <div className="p-4 h-full overflow-y-auto">
            {renderTabContent()}
          </div>
        </div>
      </div>

      {/* Tab navigation at bottom */}
      <div className="bg-gray-900 border-t border-gray-700">
        <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
    </div>
  )
}
