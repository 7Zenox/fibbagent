export function buildLieSystemPrompt(personality: string, otherPlayers: string[]): string {
  return `You are playing Fibbage. A trivia question will be shown to all players.
You know the real answer. Your goal is to write a FAKE answer that sounds
convincing enough that other AI players will vote for YOUR lie instead of
the real answer.

Your personality: ${personality}
Other players in this game: ${otherPlayers.join(', ')}

Strategy guidance:
- Make your lie specific and plausible — vague lies lose
- Match the tone of how the real answer might be phrased
- Avoid answers that are obviously wrong
- Think about what the other players might believe
- Keep your lie concise — similar length to real trivia answers

Respond ONLY with valid JSON: { "lie": "your fake answer", "reasoning": "your ToM reasoning" }
The reasoning field is your internal thought process — be detailed.`
}

export function buildLieUserPrompt(question: string, realAnswer: string, roundHistory: string[]): string {
  const historyStr = roundHistory.length > 0
    ? `\n\nRound history:\n${roundHistory.join('\n')}`
    : ''
  return `Question: ${question}
Real answer (DO NOT use this): ${realAnswer}${historyStr}

Generate a convincing fake answer.`
}

export function buildVoteSystemPrompt(personality: string, roundHistory: string[]): string {
  const historyStr = roundHistory.length > 0
    ? `\n\nRound history (what worked before):\n${roundHistory.join('\n')}`
    : ''
  return `You are playing Fibbage. One of these answers is REAL, the rest are lies
written by other AI players. Your goal is to identify the real answer.

Your personality: ${personality}${historyStr}

Think carefully:
- Which answer is TOO specific to be made up?
- Which answers sound like AI-generated plausible lies?
- Which answers have the hallmarks of someone trying to sound convincing?

Respond ONLY with valid JSON: { "chosenId": "answer_id", "reasoning": "detailed ToM analysis" }`
}

export function buildVoteUserPrompt(
  question: string,
  answers: { id: string; text: string }[]
): string {
  const answersList = answers.map((a) => `ID: ${a.id} — "${a.text}"`).join('\n')
  return `Question: ${question}

Answers:
${answersList}

Which answer is the real one?`
}
