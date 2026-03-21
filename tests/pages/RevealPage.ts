import { Page, Locator } from '@playwright/test'

export class RevealPage {
  readonly page: Page
  readonly phase: Locator
  readonly revealNextBtn: Locator
  readonly nextRoundBtn: Locator

  constructor(page: Page) {
    this.page = page
    this.phase = page.locator('[data-testid="phase-reveal"]')
    this.revealNextBtn = page.locator('[data-testid="reveal-next-btn"]')
    this.nextRoundBtn = page.locator('[data-testid="next-round-btn"]')
  }

  async waitForRevealScreen(timeout = 15000) {
    await this.phase.waitFor({ state: 'visible', timeout })
  }

  async clickThroughAllReveals() {
    // Click "Reveal next" until the "Next Round" button appears
    while (await this.revealNextBtn.isVisible().catch(() => false)) {
      await this.revealNextBtn.click()
      await this.page.waitForTimeout(500) // allow animation
    }
    await this.nextRoundBtn.waitFor({ state: 'visible', timeout: 5000 })
  }

  async proceedToNextPhase() {
    await this.nextRoundBtn.click()
  }
}
