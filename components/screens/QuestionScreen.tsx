'use client'
import { motion } from 'framer-motion'
import { AgentCard } from '@/components/AgentCard'
import { TimerBar } from '@/components/TimerBar'
import type { GameState } from '@/lib/types'

export function QuestionScreen({ state }: { state: GameState }) {
  const round = state.rounds[state.currentRound - 1]
  if (!round) return null

  const submittedIds = new Set(round.answers.map((a) => a.playerId))

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-2xl space-y-6">
        {/* Badges */}
        <div className="flex justify-between">
          <span className="bg-purple-900/60 text-purple-300 text-xs font-bold px-3 py-1 rounded-full border border-purple-700">
            {round.category}
          </span>
          <span className="bg-gray-800 text-gray-400 text-xs font-bold px-3 py-1 rounded-full capitalize">
            {round.difficulty}
          </span>
        </div>

        {/* Question */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <p className="text-gray-400 text-sm mb-2">Round {round.roundNumber} of {state.totalRounds}</p>
          <h2
            className="text-3xl font-bold text-white leading-tight"
            style={{ fontFamily: 'var(--font-fredoka)' }}
          >
            {round.question}
          </h2>
        </motion.div>

        {/* Timer */}
        <TimerBar duration={30} />

        {/* Phase label */}
        <p className="text-center text-gray-400 text-sm">
          {state.phase === 'collecting' ? '🤔 Agents are crafting their lies...' : 'Question phase'}
        </p>

        {/* Agent row */}
        <div className="flex justify-center gap-4 flex-wrap pt-2">
          {state.players.map((p) => (
            <AgentCard
              key={p.id}
              player={p}
              thinking={!submittedIds.has(p.id) && p.type === 'agent'}
              voted={submittedIds.has(p.id)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
