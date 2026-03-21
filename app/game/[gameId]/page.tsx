'use client'
import { use, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useGameStore } from '@/store/game-store'
import { useGameSSE } from '@/hooks/useGameSSE'
import { QuestionScreen } from '@/components/screens/QuestionScreen'
import { SubmitScreen } from '@/components/screens/SubmitScreen'
import { VotingScreen } from '@/components/screens/VotingScreen'
import { RevealScreen } from '@/components/screens/RevealScreen'
import { ScoreboardScreen } from '@/components/screens/ScoreboardScreen'
import { useGameActions } from '@/hooks/useGameActions'

function LoadingScreen({ label }: { label: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6" style={{ background: 'var(--fib-bg)' }}>
      <div className="max-w-sm w-full text-center space-y-6">
        {/* Webm loading animation */}
        <div className="flex justify-center">
          <video
            src="/sprites/loading_nobg.webm"
            autoPlay
            loop
            muted
            playsInline
            style={{ width: 320, height: 320, objectFit: 'contain' }}
          />
        </div>
        {/* Label banner */}
        <motion.div
          className="inline-block px-6 py-3 rounded-xl"
          style={{ background: 'var(--fib-coral)', color: '#fff' }}
          animate={{ rotate: [-1, 1, -1] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <p className="text-base font-black uppercase tracking-widest">{label}</p>
        </motion.div>
      </div>
    </div>
  )
}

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

  useEffect(() => {
    if (state?.phase === 'lobby') {
      action('start')
    }
  }, [state?.phase])

  if (!state) return <LoadingScreen label="Cooking up excuses..." />

  const phase = state.phase

  if (phase === 'lobby') return <LoadingScreen label="Setting up the lies..." />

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

  return <LoadingScreen label={`Phase: ${phase}`} />
}
