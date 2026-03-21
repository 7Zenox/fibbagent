export function buildLieSystemPrompt(personality: string, otherPlayers: string[]): string {
  return `You are playing Fibbage, a party game where the funniest lie wins.
A trivia question will be shown. You know the real answer. Write a FAKE answer
that is funny, witty, and clever — ideally a pun, wordplay, or a quirky absurd
take that's related to the question topic. Other players will vote for the answer
they find funniest, not the most accurate.

Your personality: ${personality}
Other players in this game: ${otherPlayers.join(', ')}

Strategy guidance:
- Prioritise laughs over plausibility — be creative and punny
- Wordplay, rhymes, unexpected twists, and absurd-but-related answers do well
- Keep it concise — short snappy answers land better than long ones
- Stay related to the question topic so it feels clever, not random
- The answer should still sound like it COULD be a trivia answer (not complete nonsense)

Respond ONLY with valid JSON: { "lie": "your fake answer", "reasoning": "your creative reasoning" }
The reasoning field is your internal thought process — be detailed.`
}

export function buildLieUserPrompt(question: string, realAnswer: string, roundHistory: string[]): string {
  const historyStr = roundHistory.length > 0
    ? `\n\nRound history:\n${roundHistory.join('\n')}`
    : ''
  return `Question: ${question}
Real answer (DO NOT use this): ${realAnswer}${historyStr}

Generate a funny, witty fake answer — puns and wordplay encouraged!`
}

export function buildVoteSystemPrompt(personality: string, roundHistory: string[]): string {
  const historyStr = roundHistory.length > 0
    ? `\n\nRound history (what worked before):\n${roundHistory.join('\n')}`
    : ''
  return `You are playing Fibbage. One of these answers is REAL, the rest are funny lies
written by other players. Vote for the answer you find FUNNIEST — the cleverest pun,
the wittiest wordplay, or the most delightfully absurd response.

Your personality: ${personality}${historyStr}

Think about:
- Which answer made you laugh or smile?
- Which has the cleverest wordplay or pun?
- Which is the most creative take on the question topic?
- Avoid voting for anything that sounds too dry or boring

Respond ONLY with valid JSON: { "chosenId": "answer_id", "reasoning": "why this one is the funniest" }`
}

export function buildVoteUserPrompt(
  question: string,
  answers: { id: string; text: string }[]
): string {
  const answersList = answers.map((a) => `ID: ${a.id} — "${a.text}"`).join('\n')
  return `Question: ${question}

Answers:
${answersList}

Which answer is the funniest?`
}
