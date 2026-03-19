'use client'
import { useEffect } from 'react'
import { useGameStore } from '@/store/game-store'
import type { GameState } from '@/lib/types'

export function useGameSSE(gameId: string | null) {
  const setState = useGameStore((s) => s.setState)

  useEffect(() => {
    if (!gameId) return

    const es = new EventSource(`/api/game/${gameId}/events`)

    es.addEventListener('state', (e) => {
      const data = JSON.parse(e.data) as GameState
      setState(data)
    })

    es.addEventListener('phase_change', (e) => {
      const data = JSON.parse(e.data) as GameState
      setState(data)
    })

    es.addEventListener('answer_submitted', (e) => {
      const data = JSON.parse(e.data) as GameState
      setState(data)
    })

    es.addEventListener('vote_cast', (e) => {
      const data = JSON.parse(e.data) as GameState
      setState(data)
    })

    es.addEventListener('round_end', (e) => {
      const data = JSON.parse(e.data) as GameState
      setState(data)
    })

    es.onerror = () => {
      es.close()
    }

    return () => es.close()
  }, [gameId, setState])
}
