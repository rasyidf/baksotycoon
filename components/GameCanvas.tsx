"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"
import { useGameEngine } from "@/game/context/GameContext"
import type { CustomerVisual } from "@/game/renderers/IGameRenderer"

// Pixel art styles
const pixelArtStyles = {
  pixelBorder: "image-rendering: pixelated; image-rendering: crisp-edges;",
  pixelText: "font-family: 'Press Start 2P', monospace; text-shadow: 2px 2px 0 rgba(0,0,0,0.8);",
}

const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { gameEngine, gameState } = useGameEngine()
  const [customers, setCustomers] = useState<CustomerVisual[]>([])

  useEffect(() => {
    if (!gameEngine) return

    // Subscribe to customer updates
    const unsubscribe = gameEngine.events.on("customers:update", (updatedCustomers) => {
      setCustomers(updatedCustomers)
    })

    return () => {
      unsubscribe()
    }
  }, [gameEngine])

  // Generate pixel art character for customer based on their spriteIndex
  const renderCustomerSprite = (customer: CustomerVisual) => {
    const color = `#${customer.color.toString(16).padStart(6, "0")}`
    
    // Different character styles based on spriteIndex
    switch (customer.spriteIndex) {
      case 0:
        return (
          <div className="relative w-10 h-12 pixel-character">
            {/* Head */}
            <div className="absolute w-6 h-6 bg-[${color}] top-0 left-1/2 transform -translate-x-1/2 border-2 border-black pixel-border"></div>
            {/* Body */}
            <div className="absolute w-8 h-4 bg-gray-800 top-6 left-1/2 transform -translate-x-1/2 border-2 border-black pixel-border"></div>
            {/* Legs */}
            <div className="absolute w-3 h-2 bg-gray-900 bottom-0 left-1 border-2 border-black pixel-border"></div>
            <div className="absolute w-3 h-2 bg-gray-900 bottom-0 right-1 border-2 border-black pixel-border"></div>
          </div>
        )
      case 1:
        return (
          <div className="relative w-10 h-12 pixel-character">
            {/* Hat */}
            <div className="absolute w-7 h-2 bg-red-700 top-0 left-1/2 transform -translate-x-1/2 border-2 border-black pixel-border"></div>
            {/* Head */}
            <div className="absolute w-6 h-6 bg-[${color}] top-2 left-1/2 transform -translate-x-1/2 border-2 border-black pixel-border"></div>
            {/* Body */}
            <div className="absolute w-8 h-4 bg-blue-800 top-8 left-1/2 transform -translate-x-1/2 border-2 border-black pixel-border"></div>
            {/* Legs */}
            <div className="absolute w-3 h-2 bg-gray-900 bottom-0 left-1 border-2 border-black pixel-border"></div>
            <div className="absolute w-3 h-2 bg-gray-900 bottom-0 right-1 border-2 border-black pixel-border"></div>
          </div>
        )
      default:
        return (
          <div className="relative w-10 h-12 pixel-character">
            {/* Head */}
            <div className="absolute w-6 h-6 bg-[${color}] top-0 left-1/2 transform -translate-x-1/2 border-2 border-black pixel-border"></div>
            {/* Body */}
            <div className="absolute w-8 h-4 bg-green-800 top-6 left-1/2 transform -translate-x-1/2 border-2 border-black pixel-border"></div>
            {/* Legs */}
            <div className="absolute w-3 h-2 bg-gray-900 bottom-0 left-1 border-2 border-black pixel-border"></div>
            <div className="absolute w-3 h-2 bg-gray-900 bottom-0 right-1 border-2 border-black pixel-border"></div>
          </div>
        )
    }
  }

  // Render pixel art speech bubble
  const renderSpeechBubble = (willBuy: boolean) => {
    return (
      <div className={`ml-2 relative ${willBuy ? 'bg-green-100' : 'bg-red-100'} text-black text-xs p-2 pixel-bubble`}>
        <div className="absolute w-2 h-2 bg-white bottom-1 -left-2 transform rotate-45 pixel-border"></div>
        {willBuy ? "Delicious!" : "No thanks!"}
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Stall visualization - improved pixel art design */}
      <div className="bg-gray-900 border-4 border-yellow-800 pixel-border h-1/2 mb-2 p-2 relative">
        <h3 className="text-yellow-400 mb-2 pixel-text">YOUR BAKSO STALL</h3>
        
        {/* Sky background */}
        <div className="absolute inset-0 z-0">
          <div className="w-full h-2/3 bg-gradient-to-b from-blue-500 to-blue-300"></div>
        </div>
        
        {/* Road */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gray-700 border-t-4 border-gray-600 pixel-border z-10">
          {/* Road markings */}
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-yellow-300 dotted-line"></div>
        </div>
        
        {/* Bakso stall structure */}
        <div className="absolute bottom-16 left-1/4 transform -translate-x-1/2 w-40 h-40 flex flex-col items-center z-20">
          {/* Roof */}
          <div className="w-full h-12 bg-red-800 border-4 border-red-900 pixel-border roof"></div>
          
          {/* Main stall */}
          <div className="w-full h-28 bg-yellow-700 border-4 border-yellow-800 pixel-border flex flex-col">
            {/* Sign */}
            <div className="w-3/4 h-6 bg-white border-2 border-gray-300 text-center mx-auto mt-1 text-xs flex items-center justify-center pixel-border">
              <span className="text-black font-bold pixel-text text-[10px]">BAKSO TYCOON</span>
            </div>
            
            {/* Counter */}
            <div className="w-full h-12 bg-yellow-600 border-t-4 border-yellow-800 mt-auto flex items-center justify-center">
              <div className="w-3/4 h-4 bg-gray-300 mx-auto"></div>
            </div>
          </div>
        </div>
        
        {/* Bakso pot */}
        <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 w-32 h-32 z-20">
          <div className="w-full h-2/3 bg-gray-800 border-4 border-gray-600 rounded-b-xl flex flex-col items-center justify-center pixel-border">
            <span className="text-white text-xs mb-1 pixel-text">BAKSO POT</span>
            {/* Steam animation */}
            <div className="flex space-x-1">
              <div className="w-1 h-2 bg-white animate-steam opacity-70"></div>
              <div className="w-1 h-3 bg-white animate-steam-delayed opacity-70"></div>
              <div className="w-1 h-2 bg-white animate-steam-slow opacity-70"></div>
            </div>
          </div>
          {/* Pot stand */}
          <div className="w-5/6 h-1/6 bg-red-700 border-2 border-red-800 mx-auto pixel-border"></div>
          <div className="w-3/5 h-1/6 bg-red-700 border-2 border-red-800 mx-auto pixel-border"></div>
        </div>
        
        {/* Open/Closed sign with improved styling */}
        {gameState?.dayInProgress ? (
          <div className="absolute top-10 right-4 bg-green-600 text-black px-3 py-2 pixel-border border-2 border-green-700 animate-pulse">
            <span className="text-xs font-bold pixel-text">OPEN</span>
          </div>
        ) : (
          <div className="absolute top-10 right-4 bg-red-600 text-white px-3 py-2 pixel-border border-2 border-red-700">
            <span className="text-xs font-bold pixel-text">CLOSED</span>
          </div>
        )}
      </div>

      {/* Customer visualization - improved with pixel characters */}
      <div className="bg-gray-900 border-4 border-yellow-800 pixel-border flex-1 p-2">
        <h3 className="text-yellow-400 mb-2 pixel-text">CUSTOMERS</h3>
        <div className="h-[calc(100%-2rem)] overflow-y-auto">
          {customers.length === 0 ? (
            <div className="text-gray-500 text-center mt-4 pixel-text text-xs">No customers yet</div>
          ) : (
            <div className="space-y-3">
              {customers.map((customer) => (
                <div
                  key={customer.id}
                  className="flex items-center bg-gray-800 p-3 border-2 border-gray-700 pixel-border"
                >
                  {/* Pixel art character instead of colored square */}
                  {renderCustomerSprite(customer)}
                  
                  <div className="flex-1 ml-2">
                    <div className="text-sm pixel-text text-white">{customer.name}</div>
                    {customer.patienceLevel !== undefined && (
                      <div className="w-full bg-gray-700 h-3 mt-2 border border-gray-600 pixel-border">
                        <div
                          className={`h-full pixel-border ${
                            customer.patienceLevel > 0.7 ? 'bg-green-500' : 
                            customer.patienceLevel > 0.3 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${customer.patienceLevel * 100}%` }}
                        ></div>
                      </div>
                    )}
                  </div>
                  {customer.showSpeechBubble && renderSpeechBubble(customer.willBuy)}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Pixel art CSS */}
      <style jsx>{`
        .pixel-border {
          image-rendering: pixelated;
          image-rendering: crisp-edges;
        }
        
        .pixel-text {
          font-family: monospace;
          letter-spacing: -0.5px;
          image-rendering: pixelated;
        }
        
        .pixel-character {
          image-rendering: pixelated;
          image-rendering: crisp-edges;
          transform: scale(1);
          transition: transform 0.3s ease;
        }
        
        .pixel-character:hover {
          transform: scale(1.1);
        }
        
        .pixel-bubble {
          border: 3px solid black;
          image-rendering: pixelated;
          position: relative;
        }
        
        .dotted-line {
          background-image: linear-gradient(to right, #FBBF24 50%, transparent 50%);
          background-size: 20px 1px;
          background-repeat: repeat-x;
        }
        
        .roof {
          clip-path: polygon(0% 40%, 50% 0%, 100% 40%, 100% 100%, 0% 100%);
        }
        
        @keyframes steam {
          0% { transform: translateY(0) scaleY(1); opacity: 0.7; }
          100% { transform: translateY(-10px) scaleY(1.5); opacity: 0; }
        }
        
        .animate-steam {
          animation: steam 2s ease-in-out infinite;
        }
        
        .animate-steam-delayed {
          animation: steam 2s ease-in-out 0.6s infinite;
        }
        
        .animate-steam-slow {
          animation: steam 3s ease-in-out 1.2s infinite;
        }
      `}</style>
    </div>
  )
}

export default GameCanvas
