'use client'
import { useEffect, useCallback } from 'react'
import { useGameStore } from '@/store/game-store'
import type { GameState } from '@/lib/types'

export function useGameSSE(gameId: string | null) {
  const setState = useGameStore((s) => s.setState)
  const setHumanPlayerId = useGameStore((s) => s.setHumanPlayerId)
  const setAgentError = useGameStore((s) => s.setAgentError)

  const applyState = useCallback(
    (data: GameState) => {
      setState(data)
      // Sync humanPlayerId from state (e.g. when navigating directly to game URL)
      if (data.humanPlayerId) {
        setHumanPlayerId(data.humanPlayerId)
      }
    },
    [setState, setHumanPlayerId]
  )

  useEffect(() => {
    if (!gameId) return

    const es = new EventSource(`/api/game/${gameId}/events`)

    es.addEventListener('state', (e) => {
      const data = JSON.parse(e.data) as GameState
      applyState(data)
    })

    es.addEventListener('phase_change', (e) => {
      const data = JSON.parse(e.data) as GameState
      applyState(data)
    })

    es.addEventListener('answer_submitted', (e) => {
      const data = JSON.parse(e.data) as GameState
      applyState(data)
    })

    es.addEventListener('vote_cast', (e) => {
      const data = JSON.parse(e.data) as GameState
      applyState(data)
    })

    es.addEventListener('round_end', (e) => {
      const data = JSON.parse(e.data) as GameState
      applyState(data)
    })

    es.addEventListener('all_agents_failed', (e) => {
      const data = JSON.parse(e.data) as { error: string }
      setAgentError(data.error)
    })

    es.onerror = () => {
      es.close()
    }

    return () => es.close()
  }, [gameId, applyState, setAgentError])
}
