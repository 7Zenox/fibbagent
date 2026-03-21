import { Page } from '@playwright/test'

export class LobbyPage {
  readonly page: Page

  constructor(page: Page) {
    this.page = page
  }

  async goto(gameId: string) {
    await this.page.goto(`/game/${gameId}`)
    await this.page.waitForLoadState('domcontentloaded')
  }
}
