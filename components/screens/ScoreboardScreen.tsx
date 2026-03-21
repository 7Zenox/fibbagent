'use client'
import { motion } from 'framer-motion'
import { useGameActions } from '@/hooks/useGameActions'
import { PlayerSprite } from '@/components/PlayerSprite'
import type { GameState } from '@/lib/types'

const BAR_COLORS = ['var(--fib-yellow)', 'var(--fib-teal)', 'var(--fib-coral)', '#C084FC', '#60A5FA']
const RANK_LABELS = ['1st', '2nd', '3rd', '4th', '5th', '6th']

// Character-specific accent colors matching the lobby
const NAME_ACCENT: Record<string, string> = {
  Meruem:   '#F97316',
  Kurapika: '#4ADE80',
  Killua:   '#E85D4A',
  Hisoka:   '#C084FC',
  Chrollo:  '#4ECDC4',
  Leorio:   '#F5E642',
}

function getAccent(name: string, fallbackIndex: number) {
  const first = name.split(' ')[0]
  return NAME_ACCENT[first] ?? BAR_COLORS[fallbackIndex % BAR_COLORS.length]
}

export function ScoreboardScreen({ state }: { state: GameState }) {
  const { action } = useGameActions()
  const sorted = [...state.players].sort((a, b) => b.score - a.score)
  const maxScore = Math.max(sorted[0]?.score || 1, 1)
  const isFinished = state.phase === 'finished'

  // Deception rate per player (% of opponents fooled across all rounds)
  const deceptionRate = (playerId: string) => {
    let fooled = 0
    const opponents = state.players.length - 1
    for (const r of state.rounds) {
      const lie = r.answers.find((a) => !a.isReal && a.playerId === playerId)
      if (lie) fooled += lie.votedBy.length
    }
    return state.rounds.length > 0 && opponents > 0
      ? Math.round((fooled / (state.rounds.length * opponents)) * 100)
      : 0
  }

  // ── Final leaderboard ────────────────────────────────────────────
  if (isFinished) {
    const MEDAL_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32']
    const SPRITE_MAX = 100
    const SPRITE_MIN = 36
    const SCORE_MAX_FS = 40  // px
    const SCORE_MIN_FS = 18  // px

    // Sprite and score font size scale linearly with score ratio
    function spriteSize(score: number) {
      if (maxScore === 0) return SPRITE_MIN
      return Math.round(SPRITE_MIN + (score / maxScore) * (SPRITE_MAX - SPRITE_MIN))
    }
    function scoreFontSize(score: number) {
      if (maxScore === 0) return SCORE_MIN_FS
      return Math.round(SCORE_MIN_FS + (score / maxScore) * (SCORE_MAX_FS - SCORE_MIN_FS))
    }

    return (
      <div data-testid="phase-scoreboard" className="min-h-screen flex flex-col items-center justify-center p-8" style={{ background: 'var(--fib-bg)' }}>
        <div className="w-full max-w-2xl space-y-10">

          {/* Title */}
          <div className="text-center">
            <motion.div
              initial={{ scale: 0.8, rotate: -3 }}
              animate={{ scale: 1, rotate: 0 }}
              className="inline-block px-10 py-4"
              style={{ background: 'var(--fib-yellow)', color: '#111' }}
            >
              <h2 className="text-5xl font-black uppercase tracking-tighter"
                style={{ fontFamily: 'var(--font-fredoka)' }}>
                Final Results
              </h2>
            </motion.div>
          </div>

          {/* Sprite lineup — vertical, size scales with score */}
          <div className="flex flex-col gap-5">
            {sorted.map((player, i) => {
              const accent = getAccent(player.name, i)
              const rate = deceptionRate(player.id)
              const isHuman = player.type === 'human'
              const displayName = isHuman ? 'You' : player.name.split(' ')[0]
              const ss = spriteSize(player.score)
              const sfs = scoreFontSize(player.score)
              const rankColor = i < 3 ? MEDAL_COLORS[i] : 'var(--fib-muted)'
              const rankLabel = i === 0 ? '1st' : i === 1 ? '2nd' : i === 2 ? '3rd' : `${i + 1}th`

              return (
                <motion.div
                  data-testid="scoreboard-player"
                  key={player.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-5"
                >
                  {/* Rank — only styled for top 3 */}
                  <span
                    className="font-black uppercase tracking-widest shrink-0 w-10 text-right"
                    style={{ color: rankColor, fontSize: i < 3 ? 16 : 12 }}
                  >
                    {rankLabel}
                  </span>

                  {/* Sprite — size proportional to score */}
                  <div style={{
                    width: ss, height: ss, flexShrink: 0,
                    filter: i < 3
                      ? `drop-shadow(0 0 ${Math.round(ss * 0.14)}px ${rankColor}99) drop-shadow(0 3px ${Math.round(ss * 0.18)}px ${rankColor}44)`
                      : 'none',
                    transition: 'all 0.3s ease',
                  }}>
                    <PlayerSprite sprite={player.sprite} name={displayName} size={ss} />
                  </div>

                  {/* Name + deception rate */}
                  <div className="flex-1 min-w-0">
                    <p className="font-black uppercase tracking-widest leading-none"
                      style={{ color: i < 3 ? rankColor : '#1A1714', fontSize: Math.max(11, sfs * 0.38) }}>
                      {displayName}
                    </p>
                    <p className="font-bold uppercase tracking-widest mt-0.5"
                      style={{ color: 'var(--fib-muted)', fontSize: 10 }}>
                      {rate}% deception
                    </p>
                  </div>

                  {/* Score — size proportional to score */}
                  <span
                    data-testid="player-score"
                    className="font-black tabular-nums shrink-0"
                    style={{ color: i < 3 ? rankColor : 'var(--fib-muted)', fontSize: sfs }}
                  >
                    {player.score.toLocaleString()}
                  </span>
                </motion.div>
              )
            })}
          </div>

          {/* Deception rate disclaimer */}
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
            className="text-center text-xs font-bold leading-relaxed"
            style={{ color: 'var(--fib-muted)' }}
          >
            Deception rate = % of opponents successfully fooled by your lies across all rounds.
            <br />A higher rate means you&apos;re a better liar.
          </motion.p>

          {/* Actions */}
          <div className="space-y-3">
            <motion.button
              data-testid="finish-game-btn"
              onClick={() => window.location.href = '/'}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              className="w-full py-5 text-xl font-black uppercase tracking-widest rounded-2xl"
              style={{ background: 'var(--fib-coral)', color: '#fff' }}
            >
              Play Again
            </motion.button>
            <button
              onClick={() => window.open(`/api/game/${state.id}/research-export`, '_blank')}
              className="w-full py-3 text-sm font-black uppercase tracking-widest rounded-2xl"
              style={{ background: 'transparent', border: '2px solid var(--fib-border)', color: 'var(--fib-muted)' }}
            >
              Export Research Data
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── Mid-game scoreboard — bar chart style ────────────────────────
  return (
    <div data-testid="phase-scoreboard" className="min-h-screen flex flex-col items-center p-8 pt-10" style={{ background: 'var(--fib-bg)' }}>
      <div className="w-full max-w-2xl space-y-8">

        <div className="text-center">
          <motion.div
            initial={{ scale: 0.8, rotate: -3 }}
            animate={{ scale: 1, rotate: 0 }}
            className="inline-block px-8 py-4"
            style={{ background: 'var(--fib-coral)', color: '#111' }}
          >
            <h2 data-testid="round-number" className="text-3xl font-black uppercase tracking-widest"
              style={{ fontFamily: 'var(--font-fredoka)' }}>
              Round {state.currentRound} Scores
            </h2>
          </motion.div>
        </div>

        <div className="space-y-5">
          {sorted.map((player, i) => {
            const accent = getAccent(player.name, i)
            const isHuman = player.type === 'human'
            const displayName = isHuman ? 'You' : player.name.split(' ')[0]
            return (
              <motion.div
                data-testid="scoreboard-player"
                key={player.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-black w-8 shrink-0" style={{ color: accent }}>
                      {RANK_LABELS[i] || `${i + 1}.`}
                    </span>
                    <PlayerSprite sprite={player.sprite} name={displayName} size={40} />
                    <span className="font-black text-base" style={{ color: '#1A1714' }}>{displayName}</span>
                  </div>
                  <span data-testid="player-score" className="text-2xl font-black tabular-nums"
                    style={{ color: accent }}>
                    {player.score.toLocaleString()}
                  </span>
                </div>
                <div className="w-full h-3 overflow-hidden rounded-full" style={{ background: 'var(--fib-border)' }}>
                  <motion.div className="h-full"
                    style={{ background: accent, originX: 0 }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: player.score / maxScore }}
                    transition={{ duration: 0.8, delay: i * 0.08 + 0.1, ease: 'easeOut' }} />
                </div>
              </motion.div>
            )
          })}
        </div>

        <motion.button
          data-testid="next-round-btn"
          onClick={() => action('next_round')}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
          className="w-full py-5 text-xl font-black uppercase tracking-widest rounded-2xl"
          style={{ background: 'var(--fib-coral)', color: '#fff' }}
        >
          Next Round ▶
        </motion.button>
      </div>
    </div>
  )
}
