'use client'
import { create } from 'zustand'
import type { GameState } from '@/lib/types'

interface ClientGameStore {
  gameId: string | null
  state: GameState | null
  humanPlayerId: string | null
  setGameId: (id: string) => void
  setState: (state: GameState) => void
  setHumanPlayerId: (id: string | null) => void
  reset: () => void
}

export const useGameStore = create<ClientGameStore>((set) => ({
  gameId: null,
  state: null,
  humanPlayerId: null,
  setGameId: (id) => set({ gameId: id }),
  setState: (state) => set({ state }),
  setHumanPlayerId: (id) => set({ humanPlayerId: id }),
  reset: () => set({ gameId: null, state: null, humanPlayerId: null }),
}))
