'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useGameActions } from '@/hooks/useGameActions'
import { useGameStore } from '@/store/game-store'
import { AGENT_PERSONALITIES, PERSONALITY_SPRITE, HUMAN_SPRITE } from '@/lib/types'
import { PlayerSprite } from '@/components/PlayerSprite'
import TextPressure from '@/components/TextPressure'

// Meruem: Orange, Kurapika: Green, Killua: Red, Hisoka: Purple, Chrollo: Cyan
const ACCENT_COLORS = ['#F97316', '#4ADE80', '#E85D4A', '#C084FC', '#4ECDC4']

export function LobbyScreen() {
  const [playerCount, setPlayerCount] = useState(3)
  const [includeHuman, setIncludeHuman] = useState(false)
  const [totalRounds, setTotalRounds] = useState(5)
  const [loading, setLoading] = useState(false)
  const [hoveredChar, setHoveredChar] = useState<number | null>(null)
  const { createGame } = useGameActions()
  const { setGameId, setHumanPlayerId } = useGameStore()
  const router = useRouter()

  async function handleStart() {
    setLoading(true)
    try {
      const result = await createGame({ playerCount, includeHuman, totalRounds })
      setGameId(result.gameId)
      setHumanPlayerId(result.humanPlayerId)
      router.push(`/game/${result.gameId}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col p-8 pb-10" style={{ background: 'var(--fib-bg)' }}>

      {/* ── Top: title + subtitle ── */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 relative z-10 flex flex-col items-center"
      >
        {/* Title — overflow visible so last chars aren't clipped */}
        <div style={{ position: 'relative', height: '150px', width: '70%', overflow: 'visible' }}>
          <TextPressure
            text="Fibbagents"
            fontFamily="Fredoka"
            fontUrl=""
            flex
            alpha={false}
            stroke={false}
            width={false}
            weight
            italic={false}
            textColor="#1A1714"
            strokeColor="#111111"
            minFontSize={20}
            maxFontSize={140}
          />
        </div>

        {/* Subtitle */}
        <motion.div
          className="mt-1"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
        >
          <div
            className="px-3 py-1 font-black uppercase tracking-widest text-sm rounded-full"
            style={{ background: 'var(--fib-coral)', color: '#fff', rotate: '-1deg', display: 'inline-block' }}
          >
            Who&apos;s the biggest liar?
          </div>
        </motion.div>
      </motion.div>

      {/* ── Character lineup ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex-1 flex flex-col items-center justify-center relative z-0"
      >
        <p className="text-xs font-black uppercase tracking-widest mb-6 text-center" style={{ color: 'var(--fib-muted)' }}>
          — Pick your opponents —
        </p>

        <div className="flex gap-8 flex-wrap justify-center">
          {AGENT_PERSONALITIES.map((char, i) => {
            const isActive = i < playerCount
            const accent = ACCENT_COLORS[i]

            return (
              <motion.button
                key={char.id}
                onClick={() => setPlayerCount(i < playerCount && playerCount > 2 ? Math.max(2, i) : i + 1)}
                onMouseEnter={() => setHoveredChar(i)}
                onMouseLeave={() => setHoveredChar(null)}
                whileHover={{ y: -8, scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="relative flex flex-col items-center gap-3"
                style={{ opacity: isActive ? 1 : 0.25, filter: isActive ? 'none' : 'grayscale(0.7)' }}
              >
                {/* Tick badge */}
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                      className="absolute -top-2 -right-2 z-10 w-7 h-7 flex items-center justify-center text-sm font-black rounded-full"
                      style={{ background: accent, color: '#111' }}
                    >
                      ✓
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Sprite */}
                <div
                  style={{
                    width: 140,
                    height: 140,
                    filter: isActive
                      ? `drop-shadow(0 0 16px ${accent}99) drop-shadow(0 6px 20px ${accent}44)`
                      : 'none',
                    transition: 'filter 0.2s ease',
                  }}
                >
                  <PlayerSprite
                    sprite={PERSONALITY_SPRITE[char.id] ?? '/sprites/1.png'}
                    name={char.name}
                    size={140}
                  />
                </div>

                {/* Name */}
                <p className="text-sm font-black uppercase tracking-widest"
                  style={{ color: isActive ? accent : 'var(--fib-muted)' }}>
                  {char.name}
                </p>
              </motion.button>
            )
          })}

          {/* Human — You */}
          <motion.button
            onClick={() => setIncludeHuman(!includeHuman)}
            onMouseEnter={() => setHoveredChar(5)}
            onMouseLeave={() => setHoveredChar(null)}
            whileHover={{ y: -8, scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="relative flex flex-col items-center gap-3"
            style={{ opacity: includeHuman ? 1 : 0.25, filter: includeHuman ? 'none' : 'grayscale(0.7)' }}
          >
            <AnimatePresence>
              {includeHuman && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className="absolute -top-2 -right-2 z-10 w-7 h-7 flex items-center justify-center text-sm font-black"
                  style={{ background: '#F5E642', color: '#111' }}
                >
                  ✓
                </motion.div>
              )}
            </AnimatePresence>

            <div
              style={{
                width: 140,
                height: 140,
                filter: includeHuman
                  ? `drop-shadow(0 0 16px #F5E64299) drop-shadow(0 6px 20px #F5E64244)`
                  : 'none',
                transition: 'filter 0.2s ease',
              }}
            >
              <PlayerSprite sprite={HUMAN_SPRITE} name="You" size={140} />
            </div>

            <p className="text-sm font-black uppercase tracking-widest"
              style={{ color: includeHuman ? '#F5E642' : 'var(--fib-muted)' }}>
              You
            </p>
          </motion.button>
        </div>
      </motion.div>

      {/* ── Bottom: rounds + start stacked ── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-10 flex flex-col gap-3 w-full max-w-sm mx-auto"
      >
        {/* Rounds slider */}
        <div className="space-y-2">
          <div className="flex justify-between items-baseline">
            <label className="text-xs font-black uppercase tracking-widest" style={{ color: 'var(--fib-muted)' }}>
              Rounds
            </label>
            <span className="text-2xl font-black" style={{ color: 'var(--fib-yellow)' }}>{totalRounds}</span>
          </div>
          <input type="range" min={3} max={10} value={totalRounds}
            onChange={(e) => setTotalRounds(Number(e.target.value))}
            className="w-full" style={{ accentColor: 'var(--fib-yellow)' }} />
        </div>

        {/* Start button */}
        <motion.button
          onClick={handleStart}
          disabled={loading}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="w-full py-4 text-xl font-black uppercase tracking-widest disabled:opacity-50 rounded-2xl"
          style={{ background: 'var(--fib-coral)', color: '#fff' }}
        >
          {loading ? 'Setting up...' : '▶ START'}
        </motion.button>
      </motion.div>

    </div>
  )
}
