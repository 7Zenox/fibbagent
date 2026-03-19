'use client'
import { motion } from 'framer-motion'
import { ThinkingDots } from './ThinkingDots'
import type { Player } from '@/lib/types'

interface AgentCardProps {
  player: Player
  thinking?: boolean
  voted?: boolean
  score?: number
}

export function AgentCard({ player, thinking, voted, score }: AgentCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-1"
    >
      <div className="relative">
        <div className="w-12 h-12 rounded-full bg-gray-800 border-2 border-purple-600 flex items-center justify-center text-2xl">
          {player.avatar}
        </div>
        {voted && (
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full text-xs flex items-center justify-center">
            ✓
          </div>
        )}
      </div>
      <span className="text-xs text-gray-300 font-medium text-center max-w-[80px] truncate">
        {player.name}
      </span>
      {thinking && <ThinkingDots />}
      {score !== undefined && (
        <span className="text-xs font-bold text-yellow-400">{score.toLocaleString()}</span>
      )}
    </motion.div>
  )
}
