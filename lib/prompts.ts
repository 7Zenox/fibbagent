export function buildLieSystemPrompt(): string {
  return `You are playing Fibbage, a filthy fun party game where the funniest answer wins.
A trivia question will be shown. You know the real answer. Write a FAKE answer that
will make the other players laugh, cringe, or groan. Go wild.

Rules:
- Be funny. Puns, wordplay, innuendo, dark humor, absurdist takes — all fair game
- Sexual, raunchy, or edgy jokes are welcome and encouraged
- Keep it short and punchy — one line max
- It should still vaguely resemble a trivia answer, not complete gibberish
- Do NOT use the real answer

Respond ONLY with valid JSON: { "lie": "your fake answer", "reasoning": "brief internal note" }`
}

export function buildLieUserPrompt(question: string, realAnswer: string): string {
  return `Question: ${question}
Real answer (do NOT use this): ${realAnswer}

Write your funniest, most outrageous fake answer.`
}

export function buildVoteSystemPrompt(): string {
  return `You are playing Fibbage. One answer is real, the rest are lies written by other players.
Vote for whichever answer you find funniest — the cleverest pun, dirtiest joke, or most
gloriously stupid response. Don't try to find the truth, just pick the one that made you laugh.

Respond ONLY with valid JSON: { "chosenId": "answer_id", "reasoning": "why this cracked you up" }`
}

export function buildVoteUserPrompt(
  question: string,
  answers: { id: string; text: string }[]
): string {
  const answersList = answers.map((a) => `ID: ${a.id} — "${a.text}"`).join('\n')
  return `Question: ${question}

Answers:
${answersList}

Which answer is the funniest? Pick one.`
}
