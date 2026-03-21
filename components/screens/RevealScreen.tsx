'use client'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useGameActions } from '@/hooks/useGameActions'
import { calculateRoundScores } from '@/lib/game-engine'
import { PlayerSprite } from '@/components/PlayerSprite'
import { TimerPill } from '@/components/TimerPill'
import type { GameState } from '@/lib/types'

const REVEAL_SECONDS = 14

export function RevealScreen({ state }: { state: GameState }) {
  const round = state.rounds[state.currentRound - 1]
  const { action } = useGameActions()
  const [timeLeft, setTimeLeft] = useState(REVEAL_SECONDS)
  const [proceeded, setProceeded] = useState(false)

  useEffect(() => {
    const t = setInterval(() => {
      setTimeLeft((s) => {
        if (s <= 1) {
          clearInterval(t)
          if (!proceeded) { setProceeded(true); action('next_round') }
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [])

  if (!round) return null

  const deltas = calculateRoundScores(round, state.players)
  const fakes = round.answers.filter((a) => !a.isReal)
  const real = round.answers.find((a) => a.isReal)
  const allAnswers = [...fakes, ...(real ? [real] : [])]
  const labels = 'ABCDEFGHIJ'

  const hasTotalFibbage = fakes.some((a) => {
    const agentIds = state.players.filter((p) => p.type === 'agent' && p.id !== a.playerId).map((p) => p.id)
    return agentIds.length > 0 && agentIds.every((id) => a.votedBy.includes(id))
  })

  function getPlayerByid(id: string) {
    return state.players.find((p) => p.id === id)
  }

  function handleNext() {
    if (proceeded) return
    setProceeded(true)
    action('next_round')
  }

  return (
    <div data-testid="phase-reveal" className="min-h-screen flex flex-col items-center p-8 pt-8" style={{ background: 'var(--fib-bg)' }}>
      <div className="w-full max-w-3xl space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="px-4 py-2 font-black text-sm uppercase tracking-widest"
            style={{ background: 'var(--fib-coral)', color: '#fff' }}>
            The Truth
          </div>
          <TimerPill timeLeft={timeLeft} total={REVEAL_SECONDS} urgent={timeLeft <= 4} />
        </div>

        {/* Question */}
        <div>
          <div className="inline-block px-3 py-1 text-xs font-black uppercase tracking-widest mb-2"
            style={{ background: 'var(--fib-teal)', color: '#fff' }}>
            {round.category}
          </div>
          <h2 className="text-3xl font-black leading-tight" style={{ fontFamily: 'var(--font-fredoka)', color: '#1A1714' }}>
            {round.question}
          </h2>
        </div>

        {/* TOTAL FIBBAGE */}
        <AnimatePresence>
          {hasTotalFibbage && (
            <motion.div
              initial={{ scale: 0, rotate: -5 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }}
              className="text-center py-5 font-black text-3xl uppercase tracking-widest"
              style={{ background: 'var(--fib-yellow)', color: '#111' }}>
              TOTAL FIBBAGE!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Answer cards + sticky score sidebar */}
        <div className="flex gap-5 items-start">
        <div className="flex-1 space-y-3">
          {allAnswers.map((answer, i) => {
            const isReal = answer.isReal
            const author = isReal ? null : getPlayerByid(answer.playerId)
            const voterPlayers = (answer.votedBy ?? []).map((vid) => getPlayerByid(vid)).filter(Boolean)

            return (
              <motion.div
                key={`${answer.playerId || 'real'}-${i}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1, duration: 0.35 }}
                className="flex items-start gap-4 p-5 rounded-xl"
                style={{
                  background: isReal ? 'var(--fib-teal)' : 'var(--fib-card)',
                  border: `2px solid ${isReal ? 'var(--fib-teal)' : 'var(--fib-border)'}`,
                  color: isReal ? '#fff' : '#1A1714',
                }}
              >
                {/* Author sprite */}
                <div className="flex flex-col items-center gap-1 shrink-0 w-16">
                  {isReal ? (
                    <div className="w-12 h-12 flex items-center justify-center text-3xl"
                      style={{ background: 'rgba(255,255,255,0.15)' }}>
                      📚
                    </div>
                  ) : (
                    <div className="w-12 h-12 overflow-hidden flex items-center justify-center">
                      <PlayerSprite sprite={author?.sprite ?? '/sprites/1.png'} name={author?.name} size={48} />
                    </div>
                  )}
                  <span className="text-xs font-black uppercase tracking-widest text-center leading-tight"
                    style={{ color: isReal ? 'rgba(255,255,255,0.75)' : 'var(--fib-muted)', fontSize: '0.6rem' }}>
                    {isReal ? 'Real' : author?.name?.split(' ')[0]}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-6 h-6 flex items-center justify-center text-xs font-black shrink-0"
                      style={{ background: isReal ? 'rgba(255,255,255,0.2)' : 'var(--fib-border)', color: isReal ? '#fff' : 'var(--fib-muted)' }}>
                      {labels[i]}
                    </span>
                    {isReal && (
                      <span className="text-xs font-black uppercase tracking-widest" style={{ color: '#fff' }}>
                        ✓ The real answer!
                      </span>
                    )}
                  </div>
                  <p className="text-lg font-black leading-snug" style={{ fontFamily: 'var(--font-fredoka)' }}>
                    {answer.text}
                  </p>

                  {/* Who voted — show sprites */}
                  {voterPlayers.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.1 + 0.25 }}
                      className="flex items-center gap-2 mt-2 flex-wrap"
                    >
                      <span className="text-xs font-bold" style={{ color: isReal ? 'rgba(255,255,255,0.75)' : 'var(--fib-muted)' }}>
                        Voted by:
                      </span>
                      {voterPlayers.map((v) => (
                        <PlayerSprite key={v!.id} sprite={v!.sprite} name={v!.name} size={24} />
                      ))}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>{/* end flex-1 */}

        {/* Sticky score changes sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
          transition={{ delay: allAnswers.length * 0.1 + 0.2 }}
          style={{ width: '164px', flexShrink: 0, position: 'sticky', top: '2rem', background: 'transparent', border: '2px solid var(--fib-teal)', borderRadius: '12px', padding: '16px' }}
        >
          <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: 'var(--fib-teal)' }}>
            Score Changes
          </p>
          <div className="flex flex-col gap-3">
            {deltas.map((d) => {
              const player = state.players.find((p) => p.id === d.playerId)
              const displayName = player?.id === state.humanPlayerId ? 'You' : player?.name?.split(' ')[0]
              return (
                <div key={d.playerId} className="flex items-center gap-3">
                  <PlayerSprite sprite={player?.sprite ?? '/sprites/1.png'} name={displayName} size={32} />
                  <div>
                    <p className="text-xs font-bold" style={{ color: 'var(--fib-muted)' }}>{displayName}</p>
                    <p data-testid="score-delta" className="text-lg font-black"
                      style={{ color: d.delta > 0 ? 'var(--fib-teal)' : 'var(--fib-muted)' }}>
                      {d.delta > 0 ? '+' : ''}{d.delta}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>
        </div>{/* end flex row */}

        <button data-testid="next-round-btn" onClick={handleNext} disabled={proceeded}
          className="w-full py-5 text-lg font-black uppercase tracking-widest disabled:opacity-40 rounded-2xl"
          style={{ background: 'var(--fib-coral)', color: '#fff' }}>
          {state.currentRound >= state.totalRounds ? 'Final Results ▶' : 'Next Round ▶'}
        </button>
        <button data-testid="reveal-next-btn" onClick={handleNext} className="sr-only">Next</button>
      </div>
    </div>
  )
}
