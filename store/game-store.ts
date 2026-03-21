'use client'
import { create } from 'zustand'
import type { GameState } from '@/lib/types'

interface ClientGameStore {
  gameId: string | null
  state: GameState | null
  humanPlayerId: string | null
  agentError: string | null
  setGameId: (id: string) => void
  setState: (state: GameState) => void
  setHumanPlayerId: (id: string | null) => void
  setAgentError: (err: string | null) => void
  reset: () => void
}

export const useGameStore = create<ClientGameStore>((set) => ({
  gameId: null,
  state: null,
  humanPlayerId: null,
  agentError: null,
  setGameId: (id) => set({ gameId: id }),
  setState: (state) => set({ state }),
  setHumanPlayerId: (id) => set({ humanPlayerId: id }),
  setAgentError: (err) => set({ agentError: err }),
  reset: () => set({ gameId: null, state: null, humanPlayerId: null, agentError: null }),
}))
