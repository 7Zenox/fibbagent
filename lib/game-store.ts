import type { GameState } from './types'

type SSECallback = (event: string, data: unknown) => void

const games = new Map<string, GameState>()
const subscribers = new Map<string, Set<SSECallback>>()

export const gameStore = {
  get(id: string): GameState | undefined {
    return games.get(id)
  },

  set(state: GameState): void {
    games.set(state.id, state)
  },

  update(id: string, updater: (state: GameState) => GameState): GameState | null {
    const state = games.get(id)
    if (!state) return null
    const next = updater(state)
    games.set(id, next)
    return next
  },

  subscribe(gameId: string, cb: SSECallback): () => void {
    if (!subscribers.has(gameId)) {
      subscribers.set(gameId, new Set())
    }
    subscribers.get(gameId)!.add(cb)
    return () => subscribers.get(gameId)?.delete(cb)
  },

  broadcast(gameId: string, event: string, data: unknown): void {
    subscribers.get(gameId)?.forEach((cb) => cb(event, data))
  },
}
