'use client'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameActions } from '@/hooks/useGameActions'
import { PlayerSprite } from '@/components/PlayerSprite'
import type { GameState } from '@/lib/types'

const SUBMIT_SECONDS = 60

export function SubmitScreen({ state }: { state: GameState }) {
  const round = state.rounds[state.currentRound - 1]
  const [answer, setAnswer] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [timeLeft, setTimeLeft] = useState(SUBMIT_SECONDS)
  const { action } = useGameActions()
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const humanSubmitted = round?.answers.some((a) => a.playerId === state.humanPlayerId)

  useEffect(() => {
    if (humanSubmitted || submitted) return
    timerRef.current = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [humanSubmitted, submitted])

  if (!round) return null

  async function handleSubmit() {
    if (!answer.trim()) return
    setSubmitted(true)
    if (timerRef.current) clearInterval(timerRef.current)
    await action('human_answer', { text: answer.trim() })
  }

  const agents = state.players.filter((p) => p.type === 'agent')
  const submittedIds = new Set(round.answers.map((a) => a.playerId))

  // Post-submit: agents appear one by one
  if (humanSubmitted || submitted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8" style={{ background: 'var(--fib-bg)' }}>
        <div className="w-full max-w-2xl space-y-8">
          <div className="text-center space-y-3">
            <motion.div
              initial={{ scale: 0.7, rotate: -4 }}
              animate={{ scale: 1, rotate: 0 }}
              className="inline-block px-8 py-4 rounded-xl"
              style={{ background: 'var(--fib-coral)', color: '#fff' }}
            >
              <p className="text-2xl font-black uppercase tracking-widest">Lie submitted!</p>
            </motion.div>
            <div className="inline-block px-5 py-2 rounded-xl"
              style={{ background: 'var(--fib-teal)' }}>
              <p className="text-xs font-black uppercase tracking-widest" style={{ color: '#fff' }}>
                The AIs are cooking up their fibs...
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {agents.map((agent, i) => {
              const done = submittedIds.has(agent.id)
              return (
                <motion.div
                  key={agent.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex items-center gap-4 px-5 py-4 rounded-xl"
                  style={{
                    background: done ? 'var(--fib-card)' : 'var(--fib-bg)',
                    border: `2px solid ${done ? 'var(--fib-teal)' : 'var(--fib-border)'}`,
                  }}
                >
                  <div className="w-12 h-12 shrink-0 flex items-center justify-center overflow-hidden">
                    <PlayerSprite sprite={agent.sprite} name={agent.name} size={48} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-black" style={{ color: '#1A1714' }}>{agent.name}</p>
                    <AnimatePresence mode="wait">
                      {done ? (
                        <motion.p key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                          className="text-xs font-bold uppercase tracking-widest mt-0.5"
                          style={{ color: 'var(--fib-teal)' }}>
                          Lie ready
                        </motion.p>
                      ) : (
                        <motion.p key="thinking"
                          className="text-xs font-bold uppercase tracking-widest mt-0.5"
                          style={{ color: 'var(--fib-muted)' }}
                          animate={{ opacity: [1, 0.3, 1] }}
                          transition={{ duration: 1.4, repeat: Infinity }}>
                          crafting a fib...
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  <AnimatePresence>
                    {done && (() => {
                      const ans = round.answers.find((a) => a.playerId === agent.id)
                      const failed = ans?.isFallback
                      return (
                        <motion.div
                          initial={{ scale: 0, rotate: -20 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={{ scale: 0 }}
                          transition={{ type: 'spring', stiffness: 400 }}
                          className="shrink-0 self-center w-8 h-8 rounded-full flex items-center justify-center font-black text-sm"
                          style={{
                            background: 'transparent',
                            border: `2px solid ${failed ? 'var(--fib-coral)' : 'var(--fib-teal)'}`,
                            color: failed ? 'var(--fib-coral)' : 'var(--fib-teal)',
                          }}
                        >
                          {failed ? '✗' : '✓'}
                        </motion.div>
                      )
                    })()}
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  const timerPct = timeLeft / SUBMIT_SECONDS
  const timerColor = timeLeft <= 15 ? 'var(--fib-coral)' : 'var(--fib-teal)'

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8" style={{ background: 'var(--fib-bg)' }}>
      <div className="w-full max-w-2xl space-y-6">
        <div className="w-full h-2" style={{ background: 'var(--fib-border)' }}>
          <motion.div className="h-full" style={{ background: timerColor, originX: 0 }}
            initial={{ scaleX: 1 }} animate={{ scaleX: timerPct }}
            transition={{ duration: 1, ease: 'linear' }} />
        </div>

        <div className="flex justify-between items-center">
          <span className="text-xs font-black uppercase tracking-widest" style={{ color: 'var(--fib-muted)' }}>
            Round {round.roundNumber} / {state.totalRounds}
          </span>
          <span className="text-xl font-black tabular-nums"
            style={{ color: timeLeft <= 15 ? 'var(--fib-coral)' : 'var(--fib-muted)' }}>
            {timeLeft}s
          </span>
        </div>

        <div className="inline-block px-3 py-1.5 text-xs font-black uppercase tracking-widest"
          style={{ background: 'var(--fib-teal)', color: '#fff' }}>
          {round.category}
        </div>

        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          data-testid="question-text"
          className="text-4xl font-black leading-tight"
          style={{ fontFamily: 'var(--font-fredoka)', color: 'var(--fib-text)' }}
        >
          {round.question}
        </motion.h2>
        <span data-testid="question-category" className="sr-only">{round.category}</span>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="inline-block px-4 py-2 rotate-[-0.8deg]"
          style={{ background: 'var(--fib-coral)', color: '#fff' }}
        >
          <p className="text-sm font-black uppercase tracking-widest">
            Write a funny fake answer — puns welcome!
          </p>
        </motion.div>

        <div className="space-y-3">
          <input
            data-testid="answer-input"
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="Your devious fake answer..."
            maxLength={120}
            autoFocus
            className="w-full px-5 py-4 text-xl font-bold outline-none rounded-xl"
            style={{
              background: 'var(--fib-card)',
              border: `2px solid ${answer.trim() ? 'var(--fib-yellow)' : 'var(--fib-border)'}`,
              color: '#1A1714',
            }}
          />
          <motion.button
            data-testid="submit-answer-btn"
            onClick={handleSubmit}
            disabled={!answer.trim()}
            whileHover={answer.trim() ? { scale: 1.02 } : undefined}
            whileTap={answer.trim() ? { scale: 0.97 } : undefined}
            className="w-full py-5 text-xl font-black uppercase tracking-widest disabled:opacity-40 rounded-2xl"
            style={{ background: 'var(--fib-coral)', color: '#fff' }}
          >
            LOCK IN LIE ▶
          </motion.button>
        </div>
      </div>
    </div>
  )
}
