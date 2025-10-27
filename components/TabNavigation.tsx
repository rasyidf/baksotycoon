"use client"

import type React from "react"

interface TabNavigationProps {
  activeTab: string
  setActiveTab: (tab: any) => void
}

const TabNavigation: React.FC<TabNavigationProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: "dashboard", label: "DASHBOARD" },
    { id: "inventory", label: "INVENTORY" },
    { id: "recipes", label: "RECIPES" },
    { id: "menu", label: "MENU" },
    { id: "upgrades", label: "UPGRADES" },
  ]

  return (
    <div className="flex bg-gray-800 border-b-4 border-yellow-800 pixel-border">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`px-4 py-2 text-sm ${
            activeTab === tab.id ? "bg-yellow-600 text-black font-bold" : "bg-gray-800 text-gray-300 hover:bg-gray-700"
          } border-r-4 border-yellow-800 pixel-border focus:outline-none`}
          onClick={() => setActiveTab(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

export default TabNavigation
