import { Page, Locator } from '@playwright/test'

export class VotingPage {
  readonly page: Page
  readonly phase: Locator
  readonly answerOptions: Locator

  constructor(page: Page) {
    this.page = page
    this.phase = page.locator('[data-testid="phase-voting"]')
    this.answerOptions = page.locator('[data-testid="answer-option"] button')
  }

  async waitForVotingScreen(timeout = 30000) {
    await this.phase.waitFor({ state: 'visible', timeout })
  }

  async getAnswerCount(): Promise<number> {
    return await this.answerOptions.count()
  }

  async voteForAnswer(index: number) {
    await this.answerOptions.nth(index).click()
  }

  async waitForRevealPhase(timeout = 30000) {
    await this.page.locator('[data-testid="phase-reveal"]').waitFor({ state: 'visible', timeout })
  }
}
