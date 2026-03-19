'use client'
import { motion } from 'framer-motion'
import { AnswerPill } from '@/components/AnswerPill'
import { AgentCard } from '@/components/AgentCard'
import { useGameActions } from '@/hooks/useGameActions'
import type { GameState } from '@/lib/types'

export function VotingScreen({ state }: { state: GameState }) {
  const round = state.rounds[state.currentRound - 1]
  const { action } = useGameActions()
  if (!round) return null

  const humanId = state.humanPlayerId
  const hasHumanVoted = round.voteReasoningLog.some((v) => v.voterId === humanId)
  const votedAgentIds = new Set(round.voteReasoningLog.map((v) => v.voterId))

  async function handleVote(answerId: string) {
    if (!humanId || hasHumanVoted) return
    await action('human_vote', { answerId })
  }

  // answers visible during voting (hide author)
  const answers = round.answers.filter((a) => a.playerId !== humanId)

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center p-6 pt-10">
      <div className="w-full max-w-2xl space-y-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <p className="text-gray-400 text-sm">{round.category}</p>
          <h2 className="text-xl font-bold text-white mt-1">{round.question}</h2>
          <p className="text-purple-400 text-sm mt-2">
            {humanId && !hasHumanVoted ? 'Pick the real answer!' : 'Waiting for votes...'}
          </p>
        </motion.div>

        <div className="grid gap-3">
          {answers.map((answer, i) => (
            <motion.div
              key={answer.playerId}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <AnswerPill
                index={i}
                text={answer.text}
                disabled={!humanId || hasHumanVoted}
                onClick={() => handleVote(answer.playerId)}
              />
            </motion.div>
          ))}
        </div>

        {/* Agent status */}
        <div className="flex justify-center gap-4 flex-wrap pt-2">
          {state.players.map((p) => (
            <AgentCard
              key={p.id}
              player={p}
              thinking={p.type === 'agent' && !votedAgentIds.has(p.id)}
              voted={votedAgentIds.has(p.id)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
