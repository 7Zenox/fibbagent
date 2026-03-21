'use client'
import { use, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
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
  const agentError = useGameStore((s) => s.agentError)
  const setAgentError = useGameStore((s) => s.setAgentError)
  const router = useRouter()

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

  const errorModal = (
    <AnimatePresence>
      {agentError && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ background: 'rgba(0,0,0,0.6)' }}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="w-full max-w-md rounded-2xl p-8 space-y-5"
            style={{ background: 'var(--fib-bg)', border: '3px solid var(--fib-coral)' }}
          >
            <div className="px-4 py-2 inline-block font-black text-sm uppercase tracking-widest rounded-xl"
              style={{ background: 'var(--fib-coral)', color: '#fff' }}>
              Oops
            </div>
            <p className="text-base font-bold" style={{ color: 'var(--fib-text)' }}>
              All AI agents failed to respond. The game can't continue.
            </p>
            <p className="text-xs font-mono p-3 rounded-xl break-all"
              style={{ background: 'var(--fib-card)', color: 'var(--fib-muted)' }}>
              {agentError}
            </p>
            <button
              onClick={() => { setAgentError(null); router.push('/') }}
              className="w-full py-4 font-black text-sm uppercase tracking-widest rounded-xl"
              style={{ background: 'var(--fib-coral)', color: '#fff' }}
            >
              Back to Home
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  const phase = state.phase

  let screen: React.ReactNode
  if (phase === 'lobby') {
    screen = <LoadingScreen label="Setting up the lies..." />
  } else if (phase === 'collecting' || phase === 'question') {
    if (humanPlayerId) {
      const round = state.rounds[state.currentRound - 1]
      const humanAnswered = round?.answers.some((a) => a.playerId === humanPlayerId)
      screen = !humanAnswered ? <SubmitScreen state={state} /> : <QuestionScreen state={state} />
    } else {
      screen = <QuestionScreen state={state} />
    }
  } else if (phase === 'voting') {
    screen = <VotingScreen state={state} />
  } else if (phase === 'reveal') {
    screen = <RevealScreen state={state} />
  } else if (phase === 'scoreboard' || phase === 'finished') {
    screen = <ScoreboardScreen state={state} />
  } else {
    screen = <LoadingScreen label={`Phase: ${phase}`} />
  }

  return (
    <>
      {screen}
      {errorModal}
    </>
  )
}
