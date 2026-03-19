'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useGameActions } from '@/hooks/useGameActions'
import { useGameStore } from '@/store/game-store'
import { AGENT_PERSONALITIES } from '@/lib/types'

export function LobbyScreen() {
  const [playerCount, setPlayerCount] = useState(3)
  const [includeHuman, setIncludeHuman] = useState(false)
  const [totalRounds, setTotalRounds] = useState(5)
  const [loading, setLoading] = useState(false)
  const { createGame } = useGameActions()
  const { setGameId, setHumanPlayerId } = useGameStore()
  const router = useRouter()

  const previewAgents = AGENT_PERSONALITIES.slice(0, playerCount)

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
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6">
      {/* Title */}
      <motion.div
        className="mb-10 text-center"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <motion.h1
          className="text-6xl font-bold text-white mb-2"
          style={{ fontFamily: 'var(--font-fredoka)' }}
          animate={{ textShadow: ['0 0 20px #a855f7', '0 0 40px #ec4899', '0 0 20px #a855f7'] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          🃏 FIBBAGE LLM
        </motion.h1>
        <p className="text-gray-400 text-lg">Theory of Mind Party Game</p>
        <p className="text-gray-500 text-sm mt-1">Can AIs lie to each other? Let&apos;s find out.</p>
      </motion.div>

      <Card className="w-full max-w-lg">
        <CardContent className="space-y-6">
          {/* AI Players */}
          <div>
            <label className="text-gray-300 text-sm font-semibold block mb-2">
              AI Players: <span className="text-purple-400">{playerCount}</span>
            </label>
            <input
              type="range" min={2} max={5} value={playerCount}
              onChange={(e) => setPlayerCount(Number(e.target.value))}
              className="w-full accent-purple-500"
            />
          </div>

          {/* Human toggle */}
          <div className="flex items-center justify-between">
            <span className="text-gray-300 text-sm font-semibold">I want to play too</span>
            <button
              onClick={() => setIncludeHuman(!includeHuman)}
              className={`w-12 h-6 rounded-full transition-colors ${includeHuman ? 'bg-purple-600' : 'bg-gray-600'}`}
            >
              <motion.div
                className="w-5 h-5 bg-white rounded-full mx-0.5"
                animate={{ x: includeHuman ? 22 : 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              />
            </button>
          </div>

          {/* Rounds */}
          <div>
            <label className="text-gray-300 text-sm font-semibold block mb-2">
              Rounds: <span className="text-purple-400">{totalRounds}</span>
            </label>
            <input
              type="range" min={3} max={10} value={totalRounds}
              onChange={(e) => setTotalRounds(Number(e.target.value))}
              className="w-full accent-purple-500"
            />
          </div>

          {/* Agent preview */}
          <div>
            <p className="text-gray-400 text-xs font-semibold uppercase tracking-widest mb-3">Players</p>
            <div className="flex gap-3 flex-wrap">
              {previewAgents.map((a) => (
                <motion.div
                  key={a.id}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="flex flex-col items-center gap-1"
                >
                  <div className="w-10 h-10 rounded-full bg-gray-800 border border-purple-700 flex items-center justify-center text-xl">
                    {a.emoji}
                  </div>
                  <span className="text-xs text-gray-400">{a.name.split(' ')[0]}</span>
                </motion.div>
              ))}
              {includeHuman && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-1">
                  <div className="w-10 h-10 rounded-full bg-gray-800 border-2 border-yellow-500 flex items-center justify-center text-xl">🧑</div>
                  <span className="text-xs text-yellow-400">You</span>
                </motion.div>
              )}
            </div>
          </div>

          <Button size="lg" className="w-full" onClick={handleStart} disabled={loading}>
            {loading ? 'Setting up...' : '🚀 START GAME'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
