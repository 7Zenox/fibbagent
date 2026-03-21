'use client'
import { motion, AnimatePresence } from 'framer-motion'
import { PlayerSprite } from '@/components/PlayerSprite'
import type { GameState } from '@/lib/types'

export function QuestionScreen({ state }: { state: GameState }) {
  const round = state.rounds[state.currentRound - 1]
  if (!round) return null

  const agents = state.players.filter((p) => p.type === 'agent')
  const submittedIds = new Set(round.answers.map((a) => a.playerId))
  const doneCount = agents.filter((a) => submittedIds.has(a.id)).length

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8" style={{ background: 'var(--fib-bg)' }}>
      <div className="w-full max-w-2xl space-y-8">
        <div className="flex items-center justify-between">
          <div className="px-3 py-1.5 text-xs font-black uppercase tracking-widest"
            style={{ background: 'var(--fib-teal)', color: '#fff' }}>
            {round.category}
          </div>
          <span className="text-xs font-black uppercase tracking-widest" style={{ color: 'var(--fib-muted)' }}>
            Rd {round.roundNumber} / {state.totalRounds}
          </span>
        </div>

        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-black leading-tight"
          style={{ fontFamily: 'var(--font-fredoka)', color: 'var(--fib-text)' }}
        >
          {round.question}
        </motion.h2>

        <motion.div
          className="inline-block px-5 py-3 rounded-xl"
          style={{ background: 'var(--fib-card)', border: '2px solid var(--fib-border)' }}
          animate={{ rotate: [0.6, -0.6, 0.6] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <p className="text-sm font-black uppercase tracking-widest" style={{ color: 'var(--fib-muted)' }}>
            {doneCount}/{agents.length} lies crafted...
          </p>
        </motion.div>

        <div className="grid grid-cols-2 gap-3">
          {agents.map((p, i) => {
            const done = submittedIds.has(p.id)
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.07 }}
                className="flex items-center gap-3 px-4 py-4 rounded-xl"
                style={{
                  background: done ? 'var(--fib-card)' : 'var(--fib-bg)',
                  border: `2px solid ${done ? 'var(--fib-teal)' : 'var(--fib-border)'}`,
                }}
              >
                <div className="w-12 h-12 shrink-0 overflow-hidden flex items-center justify-center">
                  <PlayerSprite sprite={p.sprite} name={p.name} size={48} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black uppercase tracking-widest truncate" style={{ color: '#1A1714' }}>{p.name}</p>
                  <AnimatePresence mode="wait">
                    {done ? (
                      <motion.p key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="text-xs font-bold mt-0.5" style={{ color: 'var(--fib-teal)' }}>
                        Lie ready
                      </motion.p>
                    ) : (
                      <motion.p key="thinking"
                        className="text-xs font-bold mt-0.5" style={{ color: 'var(--fib-muted)' }}
                        animate={{ opacity: [1, 0.3, 1] }}
                        transition={{ duration: 1.3, repeat: Infinity }}>
                        thinking...
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
                <AnimatePresence>
                  {done && (
                    <motion.div
                      initial={{ scale: 0, rotate: -20 }}
                      animate={{ scale: 1, rotate: 0 }}
                      exit={{ scale: 0 }}
                      transition={{ type: 'spring', stiffness: 400 }}
                      className="shrink-0 self-center w-10 h-10 rounded-full flex items-center justify-center font-black text-lg"
                      style={{ background: 'transparent', border: '2px solid var(--fib-teal)', color: 'var(--fib-teal)' }}
                    >
                      ✓
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
