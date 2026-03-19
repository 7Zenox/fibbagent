'use client'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { useGameActions } from '@/hooks/useGameActions'
import { calculateRoundScores } from '@/lib/game-engine'
import type { GameState } from '@/lib/types'

export function RevealScreen({ state }: { state: GameState }) {
  const round = state.rounds[state.currentRound - 1]
  const { action } = useGameActions()
  const [step, setStep] = useState(0)
  const [showTotalFibbage, setShowTotalFibbage] = useState(false)

  if (!round) return null

  const deltas = calculateRoundScores(round, state.players)
  const fakes = round.answers.filter((a) => !a.isReal)
  const real = round.answers.find((a) => a.isReal)

  // All answers in reveal order: fakes first, real last
  const allAnswers = [...fakes, ...(real ? [real] : [])]
  const isOver = step >= allAnswers.length

  useEffect(() => {
    if (isOver) {
      const hasTotalFibbage = fakes.some((a) => {
        const agentIds = state.players.filter((p) => p.type === 'agent' && p.id !== a.playerId).map((p) => p.id)
        return agentIds.length > 0 && agentIds.every((id) => a.votedBy.includes(id))
      })
      if (hasTotalFibbage) setShowTotalFibbage(true)
    }
  }, [isOver])

  function getPlayerName(id: string) {
    return state.players.find((p) => p.id === id)?.name ?? id
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center p-6 pt-10">
      <div className="w-full max-w-2xl space-y-4">
        <div className="text-center mb-4">
          <p className="text-gray-400 text-sm">{round.category}</p>
          <h2 className="text-xl font-bold text-white">{round.question}</h2>
        </div>

        <AnimatePresence>
          {showTotalFibbage && (
            <motion.div
              initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
              className="text-center py-3 bg-yellow-900/40 border border-yellow-500 rounded-xl"
            >
              <p className="text-yellow-400 font-bold text-xl">🎉 TOTAL FIBBAGE! 🎉</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-3">
          {allAnswers.map((answer, i) => {
            const revealed = step > i
            const isReal = answer.isReal
            const authorName = isReal ? 'The Question' : getPlayerName(answer.playerId)
            const voterNames = answer.votedBy.map(getPlayerName)

            return (
              <motion.div
                key={answer.playerId}
                initial={{ rotateY: -90, opacity: 0 }}
                animate={revealed ? { rotateY: 0, opacity: 1 } : { rotateY: -90, opacity: 0 }}
                transition={{ duration: 0.4, delay: 0 }}
                className={`rounded-xl border-2 p-4 ${
                  isReal && revealed
                    ? 'border-yellow-400 bg-yellow-900/20 shadow-lg shadow-yellow-900/30'
                    : 'border-gray-600 bg-gray-800/40'
                }`}
              >
                <div className="flex gap-3">
                  <span className="shrink-0 w-7 h-7 rounded-full bg-purple-800 text-purple-200 text-sm font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-white font-medium">{answer.text}</p>
                    {revealed && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                        <p className="text-sm mt-1 text-gray-400">
                          {isReal ? '✅ Real answer!' : `🃏 Written by ${authorName}`}
                        </p>
                        {voterNames.length > 0 && (
                          <p className="text-xs text-gray-500 mt-0.5">
                            Voted by: {voterNames.join(', ')}
                          </p>
                        )}
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Next button / reveal step */}
        {!isOver ? (
          <Button size="lg" className="w-full" onClick={() => setStep((s) => s + 1)}>
            Reveal next ▶
          </Button>
        ) : (
          <div className="space-y-4">
            {/* Score deltas */}
            <div className="rounded-xl bg-gray-800/60 border border-gray-700 p-4 space-y-2">
              <p className="text-gray-400 text-sm font-semibold uppercase tracking-widest">Score Changes</p>
              {deltas.map((d) => {
                const player = state.players.find((p) => p.id === d.playerId)
                return (
                  <div key={d.playerId} className="flex items-center justify-between">
                    <span className="text-gray-300 text-sm">{player?.avatar} {player?.name}</span>
                    <span className={`font-bold ${d.delta > 0 ? 'text-green-400' : 'text-gray-500'}`}>
                      {d.delta > 0 ? '+' : ''}{d.delta}
                    </span>
                  </div>
                )
              })}
            </div>
            <Button size="lg" className="w-full" onClick={() => action('next_round')}>
              {state.currentRound >= state.totalRounds ? 'Final Results' : 'Next Round →'}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
