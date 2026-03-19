import { NextRequest, NextResponse } from 'next/server'
import { gameStore } from '@/lib/game-store'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ gameId: string }> }) {
  const { gameId } = await params
  const state = gameStore.get(gameId)
  if (!state) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Strip isReal from answers unless in reveal phase
  const safeState = sanitizeState(state)
  return NextResponse.json(safeState)
}

function sanitizeState(state: ReturnType<typeof gameStore.get>) {
  if (!state) return null
  if (state.phase === 'reveal' || state.phase === 'scoreboard' || state.phase === 'finished') {
    return state
  }
  return {
    ...state,
    rounds: state.rounds.map((r) => ({
      ...r,
      realAnswer: state.phase === 'voting' || state.phase === 'collecting' ? undefined : r.realAnswer,
      answers: r.answers.map((a) => ({
        ...a,
        isReal: false, // hide until reveal
        playerId: state.phase === 'voting' ? '' : a.playerId, // hide author during voting
      })),
    })),
  }
}
