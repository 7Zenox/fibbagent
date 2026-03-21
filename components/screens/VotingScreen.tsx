'use client'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameActions } from '@/hooks/useGameActions'
import { PlayerSprite } from '@/components/PlayerSprite'
import { TimerPill } from '@/components/TimerPill'
import { HUMAN_SPRITE } from '@/lib/types'
import type { GameState } from '@/lib/types'

const VOTE_SECONDS = 30

const CARD_COLORS = [
  { bg: '#D8F0EE', accent: '#1A9B93' },
  { bg: '#EBE0F5', accent: '#7C3DBF' },
  { bg: '#F5EEC8', accent: '#8A7200' },
  { bg: '#D8F0DC', accent: '#1E8A34' },
  { bg: '#F5DDD9', accent: '#C0392B' },
  { bg: '#D8E8F5', accent: '#1E5FA8' },
]

export function VotingScreen({ state }: { state: GameState }) {
  const round = state.rounds[state.currentRound - 1]
  const { action } = useGameActions()
  const [timeLeft, setTimeLeft] = useState(VOTE_SECONDS)
  const [selected, setSelected] = useState<string | null>(null)
  const prevVotedRef = useRef<Record<string, string[]>>({})

  const humanId = state.humanPlayerId
  const hasHumanVoted = round?.voteReasoningLog.some((v) => v.voterId === humanId)
  const votedAgentIds = new Set(round?.voteReasoningLog.map((v) => v.voterId) ?? [])
  const totalVoters = state.players.length
  const totalVoted = round?.voteReasoningLog.length ?? 0
  const allVotesIn = totalVoted >= totalVoters

  useEffect(() => {
    if (hasHumanVoted) return
    const t = setInterval(() => setTimeLeft((s) => {
      if (s <= 1) {
        clearInterval(t)
        if (!hasHumanVoted && !selected) action('human_vote', { answerId: null })
        return 0
      }
      return s - 1
    }), 1000)
    return () => clearInterval(t)
  }, [hasHumanVoted])

  if (!round) return null

  async function handleVote(answerId: string) {
    if (!humanId || hasHumanVoted || selected) return
    setSelected(answerId)
    await action('human_vote', { answerId })
  }

  const answers = round.answers

  function getPlayer(id: string) {
    if (id === 'real') return { sprite: '/sprites/1.png', name: 'The Universe', isHuman: false }
    const p = state.players.find((pl) => pl.id === id)
    return {
      sprite: p?.sprite ?? '/sprites/1.png',
      name: id === humanId ? 'You' : (p?.name?.split(' ')[0] ?? 'Agent'),
      isHuman: id === humanId,
    }
  }

  const labels = 'ABCDEFGHIJ'

  return (
    <div data-testid="phase-voting" className="min-h-screen flex flex-col items-center p-6 pt-8" style={{ background: 'var(--fib-bg)' }}>
      <div className="w-full max-w-4xl space-y-5">

        {/* Top bar */}
        <div className="flex items-center justify-between">
          <AnimatePresence mode="wait">
            {hasHumanVoted ? (
              <motion.div
                key="status-banner"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-3"
              >
                <div
                  className="px-3 py-1.5 text-xs font-black uppercase tracking-widest shrink-0"
                  style={{ background: allVotesIn ? 'var(--fib-coral)' : 'var(--fib-teal)', color: '#fff' }}
                >
                  {allVotesIn ? 'All votes in!' : 'Vote Locked'}
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2" style={{ background: 'var(--fib-border)' }}>
                    <motion.div
                      className="h-full"
                      style={{ background: allVotesIn ? 'var(--fib-coral)' : 'var(--fib-teal)' }}
                      animate={{ width: `${(totalVoted / totalVoters) * 100}%` }}
                      transition={{ duration: 0.5 }}
                      initial={{ width: `${((totalVoted - 1) / totalVoters) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-black tabular-nums" style={{ color: 'var(--fib-muted)' }}>
                    {totalVoted}/{totalVoters}
                  </span>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="category-pill"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3"
              >
                <div className="px-3 py-1.5 text-xs font-black uppercase tracking-widest"
                  style={{ background: 'var(--fib-teal)', color: '#fff' }}>
                  {round.category}
                </div>
                <span className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--fib-muted)' }}>
                  Rd {round.roundNumber}/{state.totalRounds}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Timer pill — top right, only while human hasn't voted */}
          <AnimatePresence>
            {!hasHumanVoted && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <TimerPill timeLeft={timeLeft} total={VOTE_SECONDS} urgent={timeLeft <= 10} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Question */}
        <div>
          <p className="text-xs font-black uppercase tracking-widest mb-1" style={{ color: 'var(--fib-muted)' }}>
            {hasHumanVoted ? 'Waiting for the others...' : 'Pick the funniest / most real →'}
          </p>
          <h2 className="text-2xl font-black leading-tight" style={{ fontFamily: 'var(--font-fredoka)', color: '#1A1714' }}>
            {round.question}
          </h2>
        </div>

        {/* Answer grid + sticky votes sidebar */}
        <div className="flex gap-5 items-start">
        <div className="flex-1">
        <div
          data-testid="answers-list"
          className="grid gap-3"
          style={{ gridTemplateColumns: answers.length <= 3 ? `repeat(${answers.length}, 1fr)` : 'repeat(2, 1fr)' }}
        >
          {answers.map((answer, i) => {
            const { sprite, name, isHuman: isOwn } = getPlayer(answer.playerId)
            const color = CARD_COLORS[i % CARD_COLORS.length]
            const isSelected = selected === answer.playerId
            const canVote = !isOwn && !hasHumanVoted && !selected

            const voters = (answer.votedBy ?? [])
              .map((vid) => state.players.find((p) => p.id === vid))
              .filter(Boolean)
            prevVotedRef.current[answer.playerId] = answer.votedBy ?? []

            return (
              <motion.button
                data-testid="answer-option"
                key={`${answer.playerId}-${i}`}
                initial={{ opacity: 0, scale: 0.93 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.07 }}
                whileHover={canVote ? { scale: 1.03, y: -2 } : undefined}
                whileTap={canVote ? { scale: 0.96 } : undefined}
                onClick={() => canVote && handleVote(answer.playerId)}
                disabled={!canVote}
                className="relative flex flex-col justify-between p-5 text-left rounded-xl"
                style={{
                  background: isOwn ? '#FDF8D8' : isSelected ? color.accent : color.bg,
                  border: `3px solid ${isOwn ? 'var(--fib-yellow)' : isSelected ? color.accent : color.bg}`,
                  color: '#1A1714',
                  cursor: canVote ? 'pointer' : 'default',
                  minHeight: '200px',
                  opacity: isOwn ? 0.85 : 1,
                }}
              >
                {/* Top: letter + name + "YOUR LIE" badge */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black"
                    style={{ color: isOwn ? '#8A7200' : color.accent }}>
                    {labels[i]}
                  </span>
                  {isOwn
                    ? <span className="text-xs font-black uppercase tracking-widest px-2 py-0.5"
                        style={{ background: 'var(--fib-yellow)', color: '#111' }}>YOUR LIE</span>
                    : <span className="text-xs font-bold uppercase tracking-widest" style={{ color: color.accent }}>{name}</span>
                  }
                </div>

                {/* Sprite */}
                <div className="flex justify-center py-2">
                  <PlayerSprite sprite={sprite} name={name} size={72} />
                </div>

                {/* Answer text */}
                <p className="text-base font-black leading-snug mt-2" style={{ fontFamily: 'var(--font-fredoka)', fontSize: '1.1rem' }}>
                  {answer.text}
                </p>

                {/* Voter sprites — pop in as agents vote */}
                <div className="flex gap-1 flex-wrap mt-3 min-h-[28px] items-end">
                  <AnimatePresence>
                    {voters.map((voter) => (
                      <motion.div
                        key={voter!.id}
                        initial={{ scale: 0, rotate: -20, y: 10 }}
                        animate={{ scale: 1, rotate: 0, y: 0 }}
                        exit={{ scale: 0 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                        title={voter!.name}
                      >
                        <PlayerSprite sprite={voter!.sprite} name={voter!.name} size={24} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </motion.button>
            )
          })}
        </div>
        </div>{/* end flex-1 */}

        {/* Sticky votes sidebar */}
        <div style={{ width: '152px', position: 'sticky', top: '2rem', flexShrink: 0 }}>
          <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: 'var(--fib-muted)' }}>
            {hasHumanVoted ? (allVotesIn ? 'All votes in!' : 'Deliberating...') : 'Votes'}
          </p>
          <div className="flex flex-col gap-2">
            {state.players.map((p) => {
              const voted = p.type === 'agent' ? votedAgentIds.has(p.id) : hasHumanVoted
              const displayName = p.id === humanId ? 'You' : p.name.split(' ')[0]
              return (
                <div key={p.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl"
                  style={{
                    background: voted ? 'var(--fib-card)' : 'var(--fib-bg)',
                    border: `1.5px solid ${voted ? 'var(--fib-teal)' : 'var(--fib-border)'}`,
                  }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <PlayerSprite sprite={p.sprite} name={displayName} size={22} />
                    <span className="text-xs font-bold truncate" style={{ color: '#1A1714' }}>{displayName}</span>
                  </div>
                  {voted
                    ? <span className="font-black text-sm shrink-0" style={{ color: 'var(--fib-teal)' }}>✓</span>
                    : <motion.span className="text-sm shrink-0" style={{ color: 'var(--fib-muted)' }} animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.1, repeat: Infinity }}>…</motion.span>
                  }
                </div>
              )
            })}
          </div>
        </div>
        </div>{/* end flex row */}

      </div>
    </div>
  )
}
