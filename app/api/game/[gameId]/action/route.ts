import { NextRequest, NextResponse } from 'next/server'
import { gameStore } from '@/lib/game-store'
import { fetchQuestion } from '@/lib/trivia'
import { generateLie, generateVote } from '@/lib/groq-client'
import { calculateRoundScores, isGameOver, selectAnswerOrder } from '@/lib/game-engine'
import type { Answer, Round, VoteLog } from '@/lib/types'

export async function POST(req: NextRequest, { params }: { params: Promise<{ gameId: string }> }) {
  const { gameId } = await params
  const { action, payload } = await req.json()

  const state = gameStore.get(gameId)
  if (!state) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (action === 'start' || action === 'next_round') {
    const q = await fetchQuestion('easy')
    const roundNumber = state.currentRound + 1

    const newRound: Round = {
      roundNumber,
      question: q.question,
      realAnswer: q.realAnswer,
      category: q.category,
      difficulty: q.difficulty as 'easy' | 'medium' | 'hard',
      answers: [],
      voteReasoningLog: [],
    }

    const updated = gameStore.update(gameId, (s) => ({
      ...s,
      phase: 'collecting',
      currentRound: roundNumber,
      rounds: [...s.rounds, newRound],
    }))!

    gameStore.broadcast(gameId, 'phase_change', updated)

    // Trigger agent lie generation in background (non-blocking)
    triggerAgentLies(gameId, roundNumber - 1).catch(console.error)

    return NextResponse.json({ ok: true })
  }

  if (action === 'human_answer') {
    const { text } = payload as { text: string }
    const humanId = state.humanPlayerId
    if (!humanId) return NextResponse.json({ error: 'No human player' }, { status: 400 })

    const updated = gameStore.update(gameId, (s) => {
      const rounds = [...s.rounds]
      const round = { ...rounds[rounds.length - 1] }
      round.answers = [
        ...round.answers,
        { playerId: humanId, text, isReal: false, votedBy: [] },
      ]
      rounds[rounds.length - 1] = round
      return { ...s, rounds }
    })!

    gameStore.broadcast(gameId, 'answer_submitted', updated)
    await checkAllAnswersCollected(gameId)
    return NextResponse.json({ ok: true })
  }

  if (action === 'human_vote') {
    const { answerId } = payload as { answerId: string | null }
    const humanId = state.humanPlayerId
    if (!humanId) return NextResponse.json({ error: 'No human player' }, { status: 400 })

    const updated = gameStore.update(gameId, (s) => {
      const rounds = [...s.rounds]
      const round = { ...rounds[rounds.length - 1] }
      // Only mark votedBy if an answer was actually chosen (null = timed out / skipped)
      if (answerId) {
        round.answers = round.answers.map((a) =>
          a.playerId === answerId ? { ...a, votedBy: [...a.votedBy, humanId] } : a
        )
      }
      const chosenAnswer = answerId ? round.answers.find((a) => a.playerId === answerId) : null
      const voteLog: VoteLog = {
        voterId: humanId,
        chosenAnswerId: answerId ?? '',
        reasoning: answerId ? 'Human player vote' : 'Human vote skipped (timed out)',
        correct: chosenAnswer?.isReal ?? false,
        fooledBy: chosenAnswer && !chosenAnswer.isReal ? chosenAnswer.playerId : undefined,
      }
      round.voteReasoningLog = [...round.voteReasoningLog, voteLog]
      rounds[rounds.length - 1] = round
      return { ...s, rounds }
    })!

    gameStore.broadcast(gameId, 'vote_cast', updated)
    await checkAllVotesCollected(gameId)
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}

async function triggerAgentLies(gameId: string, roundIndex: number) {
  const state = gameStore.get(gameId)
  if (!state) return

  const round = state.rounds[roundIndex]
  const agents = state.players.filter((p) => p.type === 'agent')


  const results = await Promise.allSettled(
    agents.map(async (agent) => {
      const delay = 1000 + Math.random() * 4000
      await new Promise((r) => setTimeout(r, delay))

      let result: { lie: string; reasoning: string; isFallback?: boolean }
      try {
        const gen = await generateLie({
          question: round.question,
          realAnswer: round.realAnswer,
        })
        result = gen
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err)
        result = { lie: 'i plead the fifth', reasoning: msg, isFallback: true }
      }

      gameStore.update(gameId, (s) => {
        const rounds = [...s.rounds]
        const r = { ...rounds[roundIndex] }
        r.answers = [
          ...r.answers,
          {
            playerId: agent.id,
            text: result.lie,
            isReal: false,
            votedBy: [],
            reasoningChain: result.reasoning,
            isFallback: result.isFallback,
          },
        ]
        rounds[roundIndex] = r
        return { ...s, rounds }
      })

      const updated = gameStore.get(gameId)!
      gameStore.broadcast(gameId, 'answer_submitted', updated)
      return result
    })
  )

  // If every agent failed, broadcast an error event so the client can show a modal
  const allFailed = results.every(
    (r) => r.status === 'fulfilled' && r.value.isFallback
  )
  if (allFailed) {
    const firstError = results.find(
      (r) => r.status === 'fulfilled' && r.value.isFallback
    )
    const errorMsg =
      firstError?.status === 'fulfilled' ? firstError.value.reasoning : 'Unknown error'
    gameStore.broadcast(gameId, 'all_agents_failed', { error: errorMsg })
  }

  await checkAllAnswersCollected(gameId)
}

async function checkAllAnswersCollected(gameId: string) {
  const state = gameStore.get(gameId)
  if (!state) return

  const round = state.rounds[state.currentRound - 1]
  const expectedCount = state.players.length
  if (round.answers.length < expectedCount) return

  // Guard: already transitioned to voting (concurrent call) or real answer already added
  if (state.phase === 'voting' || round.answers.some((a) => a.isReal)) return

  // Add the real answer
  const withReal = gameStore.update(gameId, (s) => {
    const rounds = [...s.rounds]
    const r = { ...rounds[rounds.length - 1] }
    r.answers = selectAnswerOrder([
      ...r.answers,
      { playerId: 'real', text: r.realAnswer, isReal: true, votedBy: [] },
    ])
    rounds[rounds.length - 1] = r
    return { ...s, rounds, phase: 'voting' as const }
  })!

  gameStore.broadcast(gameId, 'phase_change', withReal)
  triggerAgentVotes(gameId, withReal.currentRound - 1).catch(console.error)
}

async function triggerAgentVotes(gameId: string, roundIndex: number) {
  const state = gameStore.get(gameId)
  if (!state) return

  const round = state.rounds[roundIndex]
  const agents = state.players.filter((p) => p.type === 'agent')


  // Shuffle answers without revealing authors
  const anonymousAnswers = round.answers.map((a) => ({ id: a.playerId, text: a.text }))

  await Promise.allSettled(
    agents.map(async (agent) => {
      const delay = 5000 + Math.random() * 7000
      await new Promise((r) => setTimeout(r, delay))

      const eligibleAnswers = anonymousAnswers.filter((a) => a.id !== agent.id)

      let result: { chosenId: string; reasoning: string }
      try {
        result = await generateVote({
          question: round.question,
          answers: eligibleAnswers,
        })
      } catch {
        // Fallback: pick a random eligible answer so the game can proceed
        const fallback = eligibleAnswers[Math.floor(Math.random() * eligibleAnswers.length)]
        result = { chosenId: fallback?.id ?? 'real', reasoning: 'Fallback vote due to API error — picking randomly' }
      }

      gameStore.update(gameId, (s) => {
        const rounds = [...s.rounds]
        const r = { ...rounds[roundIndex] }
        const chosenAnswer = r.answers.find((a) => a.playerId === result.chosenId)
        r.answers = r.answers.map((a) =>
          a.playerId === result.chosenId ? { ...a, votedBy: [...a.votedBy, agent.id] } : a
        )
        const voteLog: VoteLog = {
          voterId: agent.id,
          chosenAnswerId: result.chosenId,
          reasoning: result.reasoning,
          correct: chosenAnswer?.isReal ?? false,
          fooledBy: chosenAnswer && !chosenAnswer.isReal ? chosenAnswer.playerId : undefined,
        }
        r.voteReasoningLog = [...r.voteReasoningLog, voteLog]
        rounds[roundIndex] = r
        return { ...s, rounds }
      })

      const updated = gameStore.get(gameId)!
      gameStore.broadcast(gameId, 'vote_cast', updated)
    })
  )

  await checkAllVotesCollected(gameId)
}

async function checkAllVotesCollected(gameId: string) {
  const state = gameStore.get(gameId)
  if (!state) return

  const round = state.rounds[state.currentRound - 1]
  const totalVoters = state.players.length
  const totalVotes = round.voteReasoningLog.length
  if (totalVotes < totalVoters) return

  // Calculate scores
  const deltas = calculateRoundScores(round, state.players)
  const updated = gameStore.update(gameId, (s) => {
    const players = s.players.map((p) => {
      const delta = deltas.find((d) => d.playerId === p.id)
      return delta ? { ...p, score: p.score + delta.delta } : p
    })
    const over = isGameOver({ ...s, currentRound: s.currentRound })
    return { ...s, players, phase: over ? ('finished' as const) : ('reveal' as const) }
  })!

  gameStore.broadcast(gameId, 'round_end', updated)
}
