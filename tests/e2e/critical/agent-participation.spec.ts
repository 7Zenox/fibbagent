/**
 * Agent Participation & Scoring — API-only tests.
 * Creates agent-only games (no human) that run fully automatically.
 * Uses API polling to verify agents participate and scores are correct.
 */
import { test, expect } from '@playwright/test'
import { createGame, getGameState, sendGameAction } from '../../fixtures/game'

async function pollUntilPhase(
  request: any,
  gameId: string,
  targetPhase: string,
  maxWaitMs = 60000
): Promise<any> {
  const start = Date.now()
  while (Date.now() - start < maxWaitMs) {
    const state = await getGameState(request, gameId)
    if (state.phase === targetPhase) return state
    if (state.phase === 'finished' && targetPhase !== 'finished') return state
    await new Promise(r => setTimeout(r, 1500))
  }
  throw new Error(`Timed out waiting for phase: ${targetPhase}`)
}

async function runFullGame(request: any, gameId: string): Promise<any> {
  // Start the game
  await sendGameAction(request, gameId, 'start')
  // Wait for game to complete (scoreboard or finished)
  return await pollUntilPhase(request, gameId, 'finished', 150000)
}

test.describe('Agent Participation & Scoring (API)', () => {
  test('should have agents generate lies during collecting phase', async ({ request }) => {
    test.setTimeout(90000)
    const game = await createGame(request, { playerCount: 3, totalRounds: 1 })

    await sendGameAction(request, game.id, 'start')
    const state = await pollUntilPhase(request, game.id, 'voting')

    const round = state.rounds[state.currentRound - 1]
    expect(round.answers.length).toBeGreaterThan(0)

    // All answers come from agents (no human)
    round.answers.forEach((a: any) => {
      expect(a.text.length).toBeGreaterThan(0)
    })

    console.log('Agent lies generated:', round.answers.map((a: any) => a.text))
  })

  test('should have agents vote and produce voteReasoningLog', async ({ request }) => {
    test.setTimeout(180000)
    const game = await createGame(request, { playerCount: 3, totalRounds: 1 })
    const finalState = await runFullGame(request, game.id)

    const round = finalState.rounds[0]
    expect(round.voteReasoningLog.length).toBeGreaterThan(0)

    round.voteReasoningLog.forEach((log: any) => {
      expect(log.voterId).toBeTruthy()
      expect(log.chosenAnswerId).toBeTruthy()
      expect(log.reasoning).toBeTruthy()
      expect(typeof log.correct).toBe('boolean')
    })

    console.log(`Vote logs: ${round.voteReasoningLog.length}`)
  })

  test('should calculate scores correctly after a complete round', async ({ request }) => {
    test.setTimeout(180000)
    const game = await createGame(request, { playerCount: 3, totalRounds: 1 })
    const finalState = await runFullGame(request, game.id)

    // Verify all players have scores
    expect(finalState.players.length).toBe(3)
    const scores = finalState.players.map((p: any) => p.score)

    // At least one player should have scored (voting happened)
    expect(scores.some((s: number) => s > 0)).toBe(true)

    // Verify scores follow game rules (multiples of 500)
    scores.forEach((s: number) => {
      expect(s % 500).toBe(0)
    })

    console.log('Final scores:', scores)
  })

  test('agents should vote with non-trivial reasoning chains', async ({ request }) => {
    test.setTimeout(180000)
    const game = await createGame(request, { playerCount: 3, totalRounds: 1 })
    const finalState = await runFullGame(request, game.id)

    const round = finalState.rounds[0]
    const agentVotes = round.voteReasoningLog

    expect(agentVotes.length).toBeGreaterThan(0)

    agentVotes.forEach((vote: any) => {
      expect(vote.reasoning.length).toBeGreaterThan(20)
      console.log(`Agent ${vote.voterId} reasoning: ${vote.reasoning.substring(0, 80)}...`)
    })
  })

  test('agents should have different personalities assigned', async ({ request }) => {
    test.setTimeout(30000)
    const game = await createGame(request, { playerCount: 3, totalRounds: 1 })

    const state = await getGameState(request, game.id)
    const agents = state.players.filter((p: any) => p.type === 'agent')

    expect(agents.length).toBe(3)

    const personalities = agents.map((a: any) => a.personality)
    // All agents should have non-empty personalities
    personalities.forEach((p: string) => {
      expect(p).toBeTruthy()
      expect(p.length).toBeGreaterThan(0)
    })

    // Personalities should be distinct
    const unique = new Set(personalities)
    expect(unique.size).toBeGreaterThan(1)

    console.log('Agent personalities:', personalities)
  })
})
