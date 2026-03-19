'use client'
import { use, useEffect } from 'react'
import { useGameStore } from '@/store/game-store'
import { useGameSSE } from '@/hooks/useGameSSE'
import { QuestionScreen } from '@/components/screens/QuestionScreen'
import { SubmitScreen } from '@/components/screens/SubmitScreen'
import { VotingScreen } from '@/components/screens/VotingScreen'
import { RevealScreen } from '@/components/screens/RevealScreen'
import { ScoreboardScreen } from '@/components/screens/ScoreboardScreen'
import { useGameActions } from '@/hooks/useGameActions'

export default function GamePage({ params }: { params: Promise<{ gameId: string }> }) {
  const { gameId } = use(params)
  const { setGameId } = useGameStore()
  const { action } = useGameActions()
  const state = useGameStore((s) => s.state)
  const humanPlayerId = useGameStore((s) => s.humanPlayerId)

  useEffect(() => {
    setGameId(gameId)
  }, [gameId, setGameId])

  useGameSSE(gameId)

  // Auto-start first round when we reach lobby phase via SSE
  useEffect(() => {
    if (state?.phase === 'lobby') {
      action('start')
    }
  }, [state?.phase])

  if (!state) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-gray-400 text-lg animate-pulse">Loading game...</div>
      </div>
    )
  }

  const phase = state.phase

  // collecting phase: show submit for human, question for AI-only watch
  if (phase === 'collecting' || phase === 'question') {
    if (humanPlayerId) {
      const round = state.rounds[state.currentRound - 1]
      const humanAnswered = round?.answers.some((a) => a.playerId === humanPlayerId)
      if (!humanAnswered) return <SubmitScreen state={state} />
    }
    return <QuestionScreen state={state} />
  }

  if (phase === 'voting') return <VotingScreen state={state} />
  if (phase === 'reveal') return <RevealScreen state={state} />
  if (phase === 'scoreboard' || phase === 'finished') return <ScoreboardScreen state={state} />

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-gray-400">Phase: {phase}</div>
    </div>
  )
}
