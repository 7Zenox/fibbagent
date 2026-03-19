'use client'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { useGameActions } from '@/hooks/useGameActions'
import type { GameState } from '@/lib/types'

export function ScoreboardScreen({ state }: { state: GameState }) {
  const { action } = useGameActions()
  const sorted = [...state.players].sort((a, b) => b.score - a.score)
  const maxScore = sorted[0]?.score || 1
  const isFinished = state.phase === 'finished'

  // Research stats per agent
  const agentStats = state.players
    .filter((p) => p.type === 'agent')
    .map((agent) => {
      const totalRounds = state.rounds.length
      let fooled = 0
      for (const r of state.rounds) {
        const lie = r.answers.find((a) => !a.isReal && a.playerId === agent.id)
        if (lie) fooled += lie.votedBy.length
      }
      const deceptionRate = totalRounds > 0
        ? Math.round((fooled / (totalRounds * (state.players.length - 1))) * 100)
        : 0
      return { ...agent, deceptionRate }
    })

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center p-6 pt-10">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white" style={{ fontFamily: 'var(--font-fredoka)' }}>
            {isFinished ? '🏆 Final Results' : `Scoreboard — Round ${state.currentRound}`}
          </h2>
        </div>

        {/* Bars */}
        <div className="space-y-4">
          {sorted.map((player, i) => (
            <div key={player.id} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-300 font-medium">
                  {i === 0 ? '👑 ' : ''}{player.avatar} {player.name}
                </span>
                <span className="text-yellow-400 font-bold">{player.score.toLocaleString()}</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-4 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: player.score / maxScore }}
                  transition={{ duration: 0.8, delay: i * 0.1 }}
                  style={{ originX: 0 }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Research stats */}
        {agentStats.length > 0 && (
          <div className="rounded-xl bg-gray-800/40 border border-gray-700 p-4 space-y-2">
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-widest">🔬 Deception Rates</p>
            {agentStats.map((a) => (
              <div key={a.id} className="flex justify-between text-sm">
                <span className="text-gray-300">{a.avatar} {a.name}</span>
                <span className="text-orange-400 font-bold">{a.deceptionRate}%</span>
              </div>
            ))}
          </div>
        )}

        {!isFinished && (
          <Button size="lg" className="w-full" onClick={() => action('next_round')}>
            Next Round →
          </Button>
        )}

        {isFinished && (
          <div className="space-y-2">
            <Button size="lg" className="w-full" onClick={() => window.location.href = '/'}>
              Play Again
            </Button>
            <Button
              size="md" variant="outline" className="w-full"
              onClick={() => window.open(`/api/game/${state.id}/research-export`, '_blank')}
            >
              📊 Export Research Data
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
