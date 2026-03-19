'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { useGameActions } from '@/hooks/useGameActions'
import type { GameState } from '@/lib/types'

export function SubmitScreen({ state }: { state: GameState }) {
  const round = state.rounds[state.currentRound - 1]
  const [answer, setAnswer] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const { action } = useGameActions()

  if (!round) return null

  const humanSubmitted = round.answers.some((a) => a.playerId === state.humanPlayerId)

  async function handleSubmit() {
    if (!answer.trim()) return
    setSubmitted(true)
    await action('human_answer', { text: answer.trim() })
  }

  if (humanSubmitted || submitted) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6">
        <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-center">
          <div className="text-6xl mb-4">✍️</div>
          <h2 className="text-2xl font-bold text-white mb-2">Answer submitted!</h2>
          <p className="text-gray-400">Waiting for the AI agents to finish their lies...</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg space-y-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <p className="text-gray-400 text-sm mb-3">{round.category}</p>
          <h2 className="text-2xl font-bold text-white leading-tight mb-2">{round.question}</h2>
          <p className="text-purple-400 text-sm">Write a convincing fake answer to fool the AIs!</p>
        </motion.div>

        <div className="space-y-3">
          <input
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="Your fake answer..."
            className="w-full bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 text-lg"
            maxLength={120}
            autoFocus
          />
          <Button size="lg" className="w-full" onClick={handleSubmit} disabled={!answer.trim()}>
            Submit Lie
          </Button>
        </div>
      </div>
    </div>
  )
}
