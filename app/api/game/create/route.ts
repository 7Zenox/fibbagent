import { NextRequest, NextResponse } from 'next/server'
import { gameStore } from '@/lib/game-store'
import { AGENT_PERSONALITIES, PERSONALITY_SPRITE, HUMAN_SPRITE, GameState, Player } from '@/lib/types'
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
    sprite: PERSONALITY_SPRITE[p.id] ?? '/sprites/1.png',
    score: 0,
    model: 'llama-3.3-70b-versatile',
    personality: p.trait,
  }))

  let humanPlayerId: string | null = null
  if (includeHuman) {
    humanPlayerId = nanoidFn()
    players.push({
      id: humanPlayerId,
      name: 'Leorio',
      type: 'human',
      avatar: '🧑',
      sprite: HUMAN_SPRITE,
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
