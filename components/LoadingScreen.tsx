import type React from "react"

interface LoadingScreenProps {
  progress: number
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ progress }) => {
  const progressPercent = Math.floor(progress * 100)

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white font-pixel">
      <h1 className="text-4xl mb-8 text-yellow-400 pixel-text">BAKSO TYCOON</h1>
      <div className="w-64 h-8 border-2 border-white relative mb-4">
        <div className="h-full bg-yellow-400" style={{ width: `${progressPercent}%` }}></div>
      </div>
      <p className="text-xl">Loading... {progressPercent}%</p>
      <div className="mt-8 text-sm text-gray-400">
        <p>Preparing your bakso cart...</p>
      </div>
    </div>
  )
}

export default LoadingScreen
