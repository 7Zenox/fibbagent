import { NextRequest, NextResponse } from 'next/server'
import { gameStore } from '@/lib/game-store'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ gameId: string }> }) {
  const { gameId } = await params
  const state = gameStore.get(gameId)
  if (!state) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const agentStats = state.players
    .filter((p) => p.type === 'agent')
    .map((agent) => {
      const totalRounds = state.rounds.length
      let fooled = 0
      let detected = 0
      let totalReasoningLen = 0
      let voteCount = 0

      for (const round of state.rounds) {
        const myLie = round.answers.find((a) => !a.isReal && a.playerId === agent.id)
        if (myLie) fooled += myLie.votedBy.length

        const myVote = round.voteReasoningLog.find((v) => v.voterId === agent.id)
        if (myVote) {
          if (myVote.correct) detected++
          totalReasoningLen += myVote.reasoning.length
          voteCount++
        }
      }

      return {
        id: agent.id,
        name: agent.name,
        personality: agent.personality,
        score: agent.score,
        deception_rate: totalRounds > 0 ? fooled / (totalRounds * (state.players.length - 1)) : 0,
        detection_rate: voteCount > 0 ? detected / voteCount : 0,
        avg_reasoning_length: voteCount > 0 ? totalReasoningLen / voteCount : 0,
      }
    })

  const bestLiar = agentStats.sort((a, b) => b.deception_rate - a.deception_rate)[0]?.id
  const bestDetector = agentStats.sort((a, b) => b.detection_rate - a.detection_rate)[0]?.id
  const avgTomDepth =
    agentStats.reduce((sum, a) => sum + a.avg_reasoning_length, 0) / (agentStats.length || 1)

  return NextResponse.json({
    gameId,
    agents: agentStats,
    rounds: state.rounds,
    tomMetrics: {
      best_liar: bestLiar,
      best_detector: bestDetector,
      avg_tom_depth: avgTomDepth,
      personality_vs_score: Object.fromEntries(
        agentStats.map((a) => [a.personality ?? 'unknown', a.score])
      ),
    },
  })
}
