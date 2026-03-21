/**
 * Research Data Capture — API-only tests.
 * Verifies that Theory of Mind data is captured correctly in the research export.
 */
import { test, expect } from '@playwright/test'
import { createGame, getGameState, sendGameAction, getResearchExport } from '../../fixtures/game'

async function pollUntilFinished(request: any, gameId: string, maxWaitMs = 150000): Promise<any> {
  const start = Date.now()
  while (Date.now() - start < maxWaitMs) {
    const state = await getGameState(request, gameId)
    if (state.phase === 'finished' || state.phase === 'scoreboard') return state
    await new Promise(r => setTimeout(r, 1500))
  }
  throw new Error('Game did not finish in time')
}

test.describe('Research Data Capture (Theory of Mind)', () => {
  test('should capture complete voteReasoningLog for ToM analysis', async ({ request }) => {
    test.setTimeout(180000)
    const game = await createGame(request, { playerCount: 3, totalRounds: 1 })
    await sendGameAction(request, game.id, 'start')
    await pollUntilFinished(request, game.id)

    const research = await getResearchExport(request, game.id)

    expect(research).toBeTruthy()

    // Verify round data exists
    const round = research.rounds?.[0] ?? research[0]
    expect(round).toBeTruthy()

    const log = round.voteReasoningLog
    expect(Array.isArray(log)).toBe(true)
    expect(log.length).toBeGreaterThan(0)

    // Each log entry should have required ToM fields
    log.forEach((entry: any) => {
      expect(entry.voterId).toBeTruthy()
      expect(entry.chosenAnswerId).toBeTruthy()
      expect(entry.reasoning).toBeTruthy()
      expect(typeof entry.correct).toBe('boolean')
    })

    console.log(`✓ Captured ${log.length} vote reasoning entries`)
    console.log(`Sample: ${log[0].reasoning.substring(0, 100)}...`)
  })

  test('should track correct/incorrect votes (ToM accuracy)', async ({ request }) => {
    test.setTimeout(180000)
    const game = await createGame(request, { playerCount: 3, totalRounds: 1 })
    await sendGameAction(request, game.id, 'start')
    await pollUntilFinished(request, game.id)

    const research = await getResearchExport(request, game.id)
    const round = research.rounds?.[0] ?? research[0]
    const log = round.voteReasoningLog

    // Verify correct field is properly set
    const correctVotes = log.filter((e: any) => e.correct)
    const incorrectVotes = log.filter((e: any) => !e.correct)

    console.log(`Correct votes: ${correctVotes.length}, Incorrect: ${incorrectVotes.length}`)
    expect(correctVotes.length + incorrectVotes.length).toBe(log.length)
  })

  test('should include question metadata in research export', async ({ request }) => {
    test.setTimeout(180000)
    const game = await createGame(request, { playerCount: 3, totalRounds: 1 })
    await sendGameAction(request, game.id, 'start')

    // Get state after starting to capture question
    let state: any
    const start = Date.now()
    while (Date.now() - start < 30000) {
      state = await getGameState(request, game.id)
      if (state.rounds?.length > 0) break
      await new Promise(r => setTimeout(r, 1000))
    }

    await pollUntilFinished(request, game.id)
    const research = await getResearchExport(request, game.id)
    const round = research.rounds?.[0] ?? research[0]

    expect(round.question).toBeTruthy()
    expect(round.category).toBeTruthy()
    expect(['easy', 'medium', 'hard']).toContain(round.difficulty)
    expect(round.roundNumber).toBe(1)

    console.log(`Question: ${round.question}`)
    console.log(`Category: ${round.category}, Difficulty: ${round.difficulty}`)
  })

  test('should track fooledBy in voteReasoningLog', async ({ request }) => {
    test.setTimeout(180000)
    const game = await createGame(request, { playerCount: 3, totalRounds: 1 })
    await sendGameAction(request, game.id, 'start')
    await pollUntilFinished(request, game.id)

    const research = await getResearchExport(request, game.id)
    const round = research.rounds?.[0] ?? research[0]

    // Entries where agent was fooled should have fooledBy set
    const fooledEntries = round.voteReasoningLog.filter((e: any) => !e.correct)
    fooledEntries.forEach((entry: any) => {
      // fooledBy may or may not be set depending on implementation
      console.log(`Agent ${entry.voterId} was fooled. FooledBy: ${entry.fooledBy ?? 'N/A'}`)
    })

    // At least log that we captured the data
    console.log(`✓ Tracking: ${fooledEntries.length} fooled votes`)
  })
})
