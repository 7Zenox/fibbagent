/**
 * Answer Security — API-only tests.
 * Verifies the isReal flag is protected and only exposed at the correct phase.
 */
import { test, expect } from '@playwright/test'
import { createGame, getGameState, sendGameAction } from '../../fixtures/game'

async function pollUntilPhase(
  request: any,
  gameId: string,
  phase: string,
  maxWaitMs = 60000
): Promise<any> {
  const start = Date.now()
  while (Date.now() - start < maxWaitMs) {
    const state = await getGameState(request, gameId)
    if (state.phase === phase) return state
    if (['finished', 'scoreboard'].includes(state.phase)) return state
    await new Promise(r => setTimeout(r, 1000))
  }
  throw new Error(`Timed out waiting for phase: ${phase}`)
}

test.describe('Answer Security (isReal Flag Protection)', () => {
  test('should NOT expose isReal=true during collecting phase', async ({ request }) => {
    test.setTimeout(90000)
    const game = await createGame(request, { playerCount: 3, totalRounds: 1 })
    await sendGameAction(request, game.id, 'start')

    const state = await pollUntilPhase(request, game.id, 'collecting')
    if (!['collecting', 'voting'].includes(state.phase)) return // already past

    const round = state.rounds[state.currentRound - 1]
    if (!round?.answers?.length) return // no answers yet

    // In collecting phase, isReal should be hidden (all false)
    round.answers.forEach((answer: any) => {
      expect(answer.isReal).toBe(false)
    })

    console.log('✓ isReal hidden during collecting phase')
  })

  test('should NOT expose isReal=true during voting phase', async ({ request }) => {
    test.setTimeout(90000)
    const game = await createGame(request, { playerCount: 3, totalRounds: 1 })
    await sendGameAction(request, game.id, 'start')

    const state = await pollUntilPhase(request, game.id, 'voting')
    if (state.phase !== 'voting') {
      console.log(`Game moved past voting (phase: ${state.phase}) — skipping`)
      return
    }

    const round = state.rounds[state.currentRound - 1]
    expect(round.answers.length).toBeGreaterThan(0)

    // All answers during voting must have isReal=false (server strips it)
    round.answers.forEach((answer: any) => {
      expect(answer.isReal).toBe(false)
    })

    console.log(`✓ isReal hidden for all ${round.answers.length} answers during voting`)
  })

  test('should expose isReal in reveal/scoreboard phase', async ({ request }) => {
    test.setTimeout(180000)
    const game = await createGame(request, { playerCount: 3, totalRounds: 1 })
    await sendGameAction(request, game.id, 'start')

    const state = await pollUntilPhase(request, game.id, 'finished', 90000)

    // In reveal/scoreboard/finished, isReal should be exposed
    expect(['reveal', 'scoreboard', 'finished']).toContain(state.phase)

    if (state.rounds.length > 0) {
      const round = state.rounds[0]
      const realAnswers = round.answers.filter((a: any) => a.isReal)
      expect(realAnswers.length).toBe(1)
      console.log(`✓ Exactly 1 real answer marked after reveal: "${realAnswers[0].text}"`)
    }
  })

  test('should hide playerId (author) during voting phase', async ({ request }) => {
    test.setTimeout(90000)
    const game = await createGame(request, { playerCount: 3, totalRounds: 1 })
    await sendGameAction(request, game.id, 'start')

    const state = await pollUntilPhase(request, game.id, 'voting')
    if (state.phase !== 'voting') return

    const round = state.rounds[state.currentRound - 1]

    // During voting, playerId should be empty string (server sanitizes it)
    round.answers.forEach((answer: any) => {
      expect(answer.playerId).toBe('')
    })

    console.log('✓ Author identity (playerId) hidden during voting phase')
  })

  test('should have exactly one real answer per round', async ({ request }) => {
    test.setTimeout(180000)
    const game = await createGame(request, { playerCount: 3, totalRounds: 1 })
    await sendGameAction(request, game.id, 'start')

    const state = await pollUntilPhase(request, game.id, 'finished', 90000)

    expect(state.rounds.length).toBeGreaterThan(0)

    for (const round of state.rounds) {
      const realAnswers = round.answers.filter((a: any) => a.isReal)
      expect(realAnswers.length).toBe(1)
      console.log(`Round ${round.roundNumber}: real answer = "${realAnswers[0].text}"`)
    }
  })
})
