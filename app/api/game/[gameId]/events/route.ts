import { NextRequest } from 'next/server'
import { gameStore } from '@/lib/game-store'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ gameId: string }> }) {
  const { gameId } = await params
  const state = gameStore.get(gameId)

  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    start(controller) {
      // Send current state immediately
      if (state) {
        controller.enqueue(encoder.encode(`event: state\ndata: ${JSON.stringify(state)}\n\n`))
      }

      const unsub = gameStore.subscribe(gameId, (event, data) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`))
      })

      // Heartbeat every 15s
      const ping = setInterval(() => {
        controller.enqueue(encoder.encode(': ping\n\n'))
      }, 15000)

      // Cleanup on close (detected via request abort)
      _req.signal.addEventListener('abort', () => {
        clearInterval(ping)
        unsub()
        controller.close()
      })
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
