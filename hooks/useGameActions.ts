'use client'
import { useGameStore } from '@/store/game-store'

export function useGameActions() {
  const gameId = useGameStore((s) => s.gameId)

  async function action(
    act: 'start' | 'next_round' | 'human_answer' | 'human_vote',
    payload?: unknown
  ) {
    if (!gameId) return
    await fetch(`/api/game/${gameId}/action`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: act, payload }),
    })
  }

  async function createGame(params: {
    playerCount: number
    includeHuman: boolean
    totalRounds: number
  }) {
    const res = await fetch('/api/game/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    })
    return res.json() as Promise<{ gameId: string; humanPlayerId: string | null }>
  }

  return { action, createGame }
}
