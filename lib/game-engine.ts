import type { Answer, GameState, Player, RevealStep, Round, ScoreDelta } from './types'

export function calculateRoundScores(round: Round, players: Player[]): ScoreDelta[] {
  const deltas: ScoreDelta[] = players.map((p) => ({ playerId: p.id, delta: 0, reason: '' }))

  const realAnswer = round.answers.find((a) => a.isReal)

  for (const player of players) {
    const delta = deltas.find((d) => d.playerId === player.id)!

    // +1000 if voted for real answer
    if (realAnswer?.votedBy.includes(player.id)) {
      delta.delta += 1000
      delta.reason += '+1000 (found real answer) '
    }

    // +500 per person fooled by your lie
    const myLie = round.answers.find((a) => !a.isReal && a.playerId === player.id)
    if (myLie && myLie.votedBy.length > 0) {
      const fooled = myLie.votedBy.length
      delta.delta += fooled * 500
      delta.reason += `+${fooled * 500} (fooled ${fooled}) `
    }
  }

  // Bonus: if ALL non-human players were fooled by one lie
  for (const answer of round.answers) {
    if (answer.isReal) continue
    const allAgentIds = players.filter((p) => p.type === 'agent').map((p) => p.id)
    const otherAgents = allAgentIds.filter((id) => id !== answer.playerId)
    const fooledAll = otherAgents.every((id) => answer.votedBy.includes(id))
    if (fooledAll && otherAgents.length > 0) {
      const d = deltas.find((d) => d.playerId === answer.playerId)!
      d.delta += 500
      d.reason += '+500 (TOTAL FIBBAGE) '
    }
  }

  return deltas
}

export function selectAnswerOrder(answers: Answer[]): Answer[] {
  const shuffled = [...answers]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function isGameOver(state: GameState): boolean {
  return state.currentRound >= state.totalRounds
}

export function buildRevealSequence(round: Round): RevealStep[] {
  const steps: RevealStep[] = []
  const fakes = round.answers.filter((a) => !a.isReal)
  const real = round.answers.find((a) => a.isReal)

  for (const answer of fakes) {
    steps.push({ type: 'show_answer', answerId: answer.playerId })
    steps.push({ type: 'show_votes', answerId: answer.playerId })
    steps.push({ type: 'show_author', answerId: answer.playerId })
  }

  if (real) {
    steps.push({ type: 'show_answer', answerId: 'real' })
    steps.push({ type: 'show_votes', answerId: 'real' })
    steps.push({ type: 'show_real', answerId: 'real' })
  }

  return steps
}
