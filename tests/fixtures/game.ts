import { APIRequestContext } from '@playwright/test'

export interface GameSetupOptions {
  playerCount?: number
  includeHuman?: boolean
  totalRounds?: number
}

export async function createGame(
  request: APIRequestContext,
  options: GameSetupOptions = {}
) {
  const {
    playerCount = 3,
    includeHuman = false,
    totalRounds = 2,
  } = options

  const response = await request.post('http://localhost:3000/api/game/create', {
    data: { playerCount, includeHuman, totalRounds },
  })

  if (!response.ok()) {
    throw new Error(`Failed to create game: ${response.status()} ${response.statusText()}`)
  }

  const { gameId, humanPlayerId, state } = await response.json()
  return { id: gameId, humanPlayerId, ...state }
}

export async function getGameState(
  request: APIRequestContext,
  gameId: string
) {
  const response = await request.get(`http://localhost:3000/api/game/${gameId}/state`)

  if (!response.ok()) {
    throw new Error(`Failed to get game state: ${response.status()}`)
  }

  return await response.json()
}

export async function sendGameAction(
  request: APIRequestContext,
  gameId: string,
  action: string,
  payload?: Record<string, unknown>,
  retries = 3
) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const response = await request.post(
      `http://localhost:3000/api/game/${gameId}/action`,
      { data: { action, payload } }
    )

    if (response.ok()) {
      return await response.json()
    }

    // OpenTDB rate limit (code 5) — wait and retry
    if (response.status() === 500 && attempt < retries) {
      await new Promise(r => setTimeout(r, 3000 * attempt))
      continue
    }

    throw new Error(`Failed to send action: ${response.status()}`)
  }
}

export async function getResearchExport(
  request: APIRequestContext,
  gameId: string
) {
  const response = await request.get(
    `http://localhost:3000/api/game/${gameId}/research-export`
  )

  if (!response.ok()) {
    throw new Error(`Failed to export research data: ${response.status()}`)
  }

  return await response.json()
}
