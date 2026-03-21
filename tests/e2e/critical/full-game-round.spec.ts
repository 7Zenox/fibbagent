import { test, expect } from '@playwright/test'
import { createGame, sendGameAction } from '../../fixtures/game'
import { LobbyPage } from '../../pages/LobbyPage'
import { SubmitAnswerPage } from '../../pages/QuestionPage'
import { VotingPage } from '../../pages/VotingPage'
import { RevealPage } from '../../pages/RevealPage'
import { ScoreboardPage } from '../../pages/ScoreboardPage'

test.describe('Full Game Round (UI)', () => {
  test('should auto-start and reach submit screen', async ({ page, request }) => {
    test.setTimeout(60000)
    const game = await createGame(request, {
      playerCount: 2,
      includeHuman: true,
      totalRounds: 1,
    })

    // Pre-start via API so the game is already in collecting phase
    await sendGameAction(request, game.id, 'start')

    const lobby = new LobbyPage(page)
    await lobby.goto(game.id)

    // Game is already in collecting phase — SubmitScreen should appear
    const submitPage = new SubmitAnswerPage(page)
    await submitPage.waitForSubmitScreen(30000)

    // Verify question is shown
    const question = await submitPage.getQuestion()
    const category = await submitPage.getCategory()
    expect(question.length).toBeGreaterThan(5)
    expect(category.length).toBeGreaterThan(0)

    await page.screenshot({ path: 'test-results/01-submit-screen.png' })
    console.log(`Question: ${question}`)
    console.log(`Category: ${category}`)
  })

  test('should submit answer and reach voting screen', async ({ page, request }) => {
    test.setTimeout(90000)
    const game = await createGame(request, {
      playerCount: 2,
      includeHuman: true,
      totalRounds: 1,
    })
    await sendGameAction(request, game.id, 'start')

    const lobby = new LobbyPage(page)
    await lobby.goto(game.id)

    const submitPage = new SubmitAnswerPage(page)
    await submitPage.waitForSubmitScreen(30000)

    await submitPage.submitAnswer('My clever test lie')

    // Wait for voting screen (agents need to generate lies first)
    const votingPage = new VotingPage(page)
    await votingPage.waitForVotingScreen(30000)

    // Verify answers are shown (real + 2 agent lies)
    const answerCount = await votingPage.getAnswerCount()
    expect(answerCount).toBeGreaterThan(0)

    await page.screenshot({ path: 'test-results/02-voting-screen.png' })
    console.log(`Answers shown: ${answerCount}`)
  })

  test('should complete full round: submit → vote → reveal → scoreboard', async ({
    page,
    request,
  }) => {
    test.setTimeout(180000)
    const game = await createGame(request, {
      playerCount: 2,
      includeHuman: true,
      totalRounds: 1,
    })
    await sendGameAction(request, game.id, 'start')

    const lobby = new LobbyPage(page)
    await lobby.goto(game.id)

    // === SUBMIT ANSWER ===
    const submitPage = new SubmitAnswerPage(page)
    await submitPage.waitForSubmitScreen(30000)
    await submitPage.submitAnswer('Test lie for E2E')

    // === VOTE ===
    const votingPage = new VotingPage(page)
    await votingPage.waitForVotingScreen(30000)
    await votingPage.voteForAnswer(0)

    // === REVEAL (may be skipped if last round) ===
    const revealPage = new RevealPage(page)
    const scoreboardPage = new ScoreboardPage(page)

    // 1-round games go directly to finished/scoreboard, skipping reveal
    const revealOrScoreboard = await Promise.race([
      revealPage.phase.waitFor({ state: 'visible', timeout: 15000 }).then(() => 'reveal'),
      scoreboardPage.phase.waitFor({ state: 'visible', timeout: 15000 }).then(() => 'scoreboard'),
    ])

    if (revealOrScoreboard === 'reveal') {
      await page.screenshot({ path: 'test-results/03-reveal-screen.png' })
      await revealPage.clickThroughAllReveals()
      await revealPage.proceedToNextPhase()
      await scoreboardPage.waitForScoreboard(10000)
    } else {
      await page.screenshot({ path: 'test-results/03-scoreboard-direct.png' })
    }

    const playerCount = await scoreboardPage.getPlayerCount()
    expect(playerCount).toBe(3) // 2 agents + 1 human

    const scores = await scoreboardPage.getScores()
    expect(scores.length).toBe(3)
    expect(scores.some(s => s >= 0)).toBe(true)

    await page.screenshot({ path: 'test-results/04-scoreboard.png' })
    console.log('Final scores:', scores)

    // Last round — should show finish button
    expect(await scoreboardPage.isFinished()).toBe(true)
  })
})
