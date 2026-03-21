import { Page, Locator } from '@playwright/test'

export class SubmitAnswerPage {
  readonly page: Page
  readonly questionText: Locator
  readonly questionCategory: Locator
  readonly answerInput: Locator
  readonly submitButton: Locator

  constructor(page: Page) {
    this.page = page
    this.questionText = page.locator('[data-testid="question-text"]')
    this.questionCategory = page.locator('[data-testid="question-category"]')
    this.answerInput = page.locator('[data-testid="answer-input"]')
    this.submitButton = page.locator('[data-testid="submit-answer-btn"]')
  }

  async waitForSubmitScreen(timeout = 15000) {
    await this.answerInput.waitFor({ state: 'visible', timeout })
  }

  async getQuestion(): Promise<string> {
    return await this.questionText.textContent().then(t => t || '')
  }

  async getCategory(): Promise<string> {
    return await this.questionCategory.textContent().then(t => t || '')
  }

  async submitAnswer(answer: string) {
    await this.answerInput.fill(answer)
    await this.submitButton.click()
    // Wait for submission confirmation (input disappears)
    await this.answerInput.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {})
  }
}
