"use client"

import { useEffect, useState } from "react"
import { GameProvider } from "@/game/context/GameContext"
import GameEngine from "@/game/GameEngine"
import { initialGameState } from "@/game/constants"
import GameUI from "@/components/GameUI"
import LoadingScreen from "@/components/LoadingScreen"
import { preloadGameAssetsWithProgress } from "@/game/assets"

export default function Home() {
  const [isLoading, setIsLoading] = useState(true)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [gameEngine, setGameEngine] = useState<GameEngine | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Add debugging messages
    console.log("Starting game initialization...")
    
    // Preload game assets
    preloadGameAssetsWithProgress((progress) => {
      console.log(`Asset loading progress: ${progress * 100}%`)
      setLoadingProgress(progress)
    }).then(() => {
      console.log("Assets loaded successfully, initializing game engine...")
      try {
        // Initialize game engine
        const engine = new GameEngine(initialGameState)
        console.log("Game engine created")
        setGameEngine(engine)
        
        // Start the engine
        console.log("Starting game engine...")
        engine.start()
        console.log("Game engine started successfully")
        
        setIsLoading(false)
      } catch (err) {
        console.error("Error during game initialization:", err)
        setError(`Game initialization failed: ${err instanceof Error ? err.message : String(err)}`)
        setIsLoading(false)
      }
    }).catch((err) => {
      console.error("Asset preload failed", err)
      setError(`Asset loading failed: ${err instanceof Error ? err.message : String(err)}`)
      setIsLoading(false)
    })

    // Cleanup function
    return () => {
      if (gameEngine) {
        console.log("Destroying game engine...")
        try {
          gameEngine.destroy()
          console.log("Game engine destroyed successfully")
        } catch (err) {
          console.error("Error destroying game engine:", err)
        }
      }
    }
  }, [])

  if (isLoading) {
    return <LoadingScreen progress={loadingProgress} />
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-red-900 text-white p-4">
        <h1 className="text-2xl font-bold mb-4">Error Starting Game</h1>
        <p className="mb-8">{error}</p>
        <button 
          className="px-4 py-2 bg-red-700 hover:bg-red-600 rounded"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <GameProvider initialGameEngine={gameEngine}>
      <GameUI />
    </GameProvider>
  )
}
