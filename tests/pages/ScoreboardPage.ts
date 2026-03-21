import { Page, Locator } from '@playwright/test'

export class ScoreboardPage {
  readonly page: Page
  readonly phase: Locator
  readonly players: Locator
  readonly scores: Locator
  readonly nextRoundBtn: Locator
  readonly finishBtn: Locator

  constructor(page: Page) {
    this.page = page
    this.phase = page.locator('[data-testid="phase-scoreboard"]')
    this.players = page.locator('[data-testid="scoreboard-player"]')
    this.scores = page.locator('[data-testid="player-score"]')
    this.nextRoundBtn = page.locator('[data-testid="next-round-btn"]')
    this.finishBtn = page.locator('[data-testid="finish-game-btn"]')
  }

  async waitForScoreboard(timeout = 15000) {
    await this.phase.waitFor({ state: 'visible', timeout })
  }

  async getPlayerCount(): Promise<number> {
    return await this.players.count()
  }

  async getScores(): Promise<number[]> {
    const count = await this.scores.count()
    const scores: number[] = []
    for (let i = 0; i < count; i++) {
      const text = await this.scores.nth(i).textContent()
      scores.push(parseInt(text?.replace(/,/g, '') || '0', 10))
    }
    return scores
  }

  async continueToNextRound() {
    await this.nextRoundBtn.click()
  }

  async isFinished(): Promise<boolean> {
    return await this.finishBtn.isVisible()
  }
}
