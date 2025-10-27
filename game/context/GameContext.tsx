"use client"

import React, { createContext, useContext, useEffect, useState } from 'react'
import type { GameState } from '../types'
import GameEngine from '../GameEngine'

// Define the shape of our context
interface GameContextType {
  gameEngine: GameEngine | null
  gameState: GameState | null
}

// Create context with default values
const GameContext = createContext<GameContextType>({
  gameEngine: null,
  gameState: null,
})

// Custom hook for using the game context
export const useGameEngine = () => useContext(GameContext)

interface GameProviderProps {
  children: React.ReactNode
  initialGameEngine: GameEngine | null
}

// Provider component that wraps the app and provides GameEngine instance
export function GameProvider({ children, initialGameEngine }: GameProviderProps) {
  const [gameEngine] = useState<GameEngine | null>(initialGameEngine)
  const [gameState, setGameState] = useState<GameState | null>(
    gameEngine ? gameEngine.getState() : null
  )

  // Set up event listener for state updates
  useEffect(() => {
    if (!gameEngine) {
      console.warn("GameProvider: No game engine provided")
      return
    }

    console.log("GameProvider: Setting up state update listener")
    
    // Subscribe to state updates
    const unsubscribeState = gameEngine.events.on('state:update', (newState) => {
      console.log("GameProvider: State update received")
      setGameState(newState)
    })

    // Clean up on unmount
    return () => {
      console.log("GameProvider: Cleaning up state update listener")
      unsubscribeState()
    }
  }, [gameEngine])

  // Create value object
  const value = {
    gameEngine,
    gameState,
  }

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}