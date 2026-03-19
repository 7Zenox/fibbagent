import { NextRequest, NextResponse } from 'next/server'
import { gameStore } from '@/lib/game-store'
import { AGENT_PERSONALITIES, GameState, Player } from '@/lib/types'
import { nanoid } from 'nanoid'

function nanoidFn() {
  return Math.random().toString(36).slice(2, 10)
}

export async function POST(req: NextRequest) {
  const { playerCount = 3, includeHuman = false, totalRounds = 5 } = await req.json()

  const shuffled = [...AGENT_PERSONALITIES].sort(() => Math.random() - 0.5)
  const selected = shuffled.slice(0, Math.min(playerCount, AGENT_PERSONALITIES.length))

  const players: Player[] = selected.map((p) => ({
    id: nanoidFn(),
    name: p.name,
    type: 'agent',
    avatar: p.emoji,
    score: 0,
    model: 'compound-beta',
    personality: p.trait,
  }))

  let humanPlayerId: string | null = null
  if (includeHuman) {
    humanPlayerId = nanoidFn()
    players.push({
      id: humanPlayerId,
      name: 'You',
      type: 'human',
      avatar: '🧑',
      score: 0,
    })
  }

  const gameId = nanoidFn()
  const state: GameState = {
    id: gameId,
    phase: 'lobby',
    players,
    rounds: [],
    currentRound: 0,
    totalRounds,
    humanPlayerId,
    createdAt: Date.now(),
  }

  gameStore.set(state)

  return NextResponse.json({ gameId, humanPlayerId, state })
}
