Here's a complete, actionable Claude Code plan. This is structured as a `CLAUDE.md` spec you paste directly into Claude Code to scaffold the entire project.

***

```markdown
# CLAUDE.md — Fibbage LLM: Theory of Mind Party Game

## Project Overview
Build a Fibbage-inspired browser party game where Groq LLM agents compete
against each other (and optionally a human player). The research goal is to
measure Theory of Mind in LLMs: can they craft lies convincing enough to fool
other LLMs? Can they detect other agents' lies?

## Tech Stack
- **Framework**: Next.js 15 (App Router, TypeScript)
- **Styling**: Tailwind CSS v4
- **Components**: shadcn/ui (copy-paste, not installed as package)
- **Animation**: Framer Motion
- **LLM**: Groq SDK (`groq-sdk`) — model: `compound-beta`
- **Trivia API**: Open Trivia Database (opentdb.com) — free, no auth
- **State**: Zustand (client) + Next.js API routes (server)
- **Real-time**: Server-Sent Events (SSE) via Next.js Route Handlers
- **DB**: In-memory Map on server (no database needed for MVP)
- **Fonts**: Google Fonts — Fredoka (display), Inter (body)

---

## Project Structure

```
fibbage-llm/
├── app/
│   ├── layout.tsx                  # Root layout, font setup
│   ├── page.tsx                    # Landing / lobby creation page
│   ├── game/
│   │   └── [gameId]/
│   │       └── page.tsx            # Main game page (SSE consumer)
│   └── api/
│       ├── game/
│       │   ├── create/route.ts     # POST: create game, return gameId
│       │   └── [gameId]/
│       │       ├── state/route.ts  # GET: full game state snapshot
│       │       ├── events/route.ts # GET: SSE stream for real-time updates
│       │       └── action/route.ts # POST: advance game phase
│       └── agents/
│           ├── generate-lie/route.ts  # POST: Groq call → fake answer
│           └── vote/route.ts          # POST: Groq call → voting decision
├── components/
│   ├── screens/
│   │   ├── LobbyScreen.tsx         # Pre-game setup
│   │   ├── QuestionScreen.tsx      # Show question, wait for answers
│   │   ├── SubmitScreen.tsx        # Human answer input
│   │   ├── VotingScreen.tsx        # All answers shown, agents/human vote
│   │   ├── RevealScreen.tsx        # Animated answer reveal
│   │   └── ScoreboardScreen.tsx    # Round scores + cumulative
│   ├── ui/                         # shadcn/ui components (copied in)
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   └── badge.tsx
│   ├── AgentCard.tsx               # Avatar + name + status for each agent
│   ├── AnswerPill.tsx              # Animated answer option in voting
│   ├── TimerBar.tsx                # Framer Motion countdown bar
│   ├── ThinkingDots.tsx            # LLM "thinking" animation
│   └── ScorePopup.tsx              # +points floating animation
├── lib/
│   ├── game-engine.ts              # Core game logic (pure functions)
│   ├── game-store.ts               # Server-side in-memory game store
│   ├── groq-client.ts              # Groq SDK setup + typed wrappers
│   ├── trivia.ts                   # OpenTDB fetch + decode HTML entities
│   ├── prompts.ts                  # All LLM system + user prompts
│   └── types.ts                    # All shared TypeScript types
├── store/
│   └── game-store.ts               # Zustand client store
├── hooks/
│   ├── useGameSSE.ts               # SSE subscription hook
│   └── useGameActions.ts           # Typed API call wrappers
└── public/
    └── sounds/                     # Optional: reveal, correct, wrong sounds
```

---

## Types (`lib/types.ts`)

```typescript
export type GamePhase =
  | 'lobby'
  | 'question'
  | 'collecting'     // agents submitting lies
  | 'voting'         // agents voting
  | 'reveal'
  | 'scoreboard'
  | 'finished'

export type PlayerType = 'human' | 'agent'

export interface Player {
  id: string
  name: string
  type: PlayerType
  avatar: string        // emoji
  score: number
  model?: string        // groq model name for agents
  personality?: string  // e.g. "confident", "cautious", "chaotic"
}

export interface Answer {
  playerId: string
  text: string
  isReal: boolean
  votedBy: string[]     // playerIds who voted for this
  reasoningChain?: string  // agent's internal ToM reasoning (research log)
}

export interface Round {
  roundNumber: number
  question: string
  realAnswer: string
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
  answers: Answer[]
  voteReasoningLog: VoteLog[]  // research data
}

export interface VoteLog {
  voterId: string
  chosenAnswerId: string
  reasoning: string        // full chain-of-thought from agent
  correct: boolean
  fooledBy?: string        // playerId whose lie they fell for
}

export interface GameState {
  id: string
  phase: GamePhase
  players: Player[]
  rounds: Round[]
  currentRound: number
  totalRounds: number
  humanPlayerId: string | null
  createdAt: number
}
```

---

## Game Engine (`lib/game-engine.ts`)

Implement these pure functions (no side effects):

```typescript
// Score calculation
function calculateRoundScores(round: Round, players: Player[]): ScoreDelta[]
// Rules:
// - Your lie fools someone → +500 per person fooled
// - You vote for the real answer → +1000
// - Nobody voted for your lie → +0
// - Bonus: if ALL agents are fooled by your lie → +500 extra ("total fibbage")

function selectAnswerOrder(answers: Answer[]): Answer[]
// Shuffle answers but always include the real one
// Never reveal which is real until RevealScreen

function isGameOver(state: GameState): boolean

function buildRevealSequence(round: Round): RevealStep[]
// Returns ordered animation steps: show each answer → highlight votes → reveal real
```

---

## Trivia API (`lib/trivia.ts`)

Fetch from OpenTDB. Decode HTML entities in all fields.

```typescript
const OPENTDB_URL = 'https://opentdb.com/api.php'

export async function fetchQuestion(
  difficulty: 'easy' | 'medium' | 'hard' = 'medium',
  category?: number
): Promise<{ question: string; realAnswer: string; category: string; difficulty: string }>
// Use type=multiple, pick one correct_answer as realAnswer
// Decode HTML entities (& etc.) using he library or custom decoder
// Avoid boolean (True/False) questions — too easy to fake
```

---

## Groq Client (`lib/groq-client.ts`)

```typescript
import Groq from 'groq-sdk'
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })
export const MODEL = 'compound-beta'

export async function generateLie(params: {
  question: string
  realAnswer: string
  playerPersonality: string
  otherPlayers: string[]   // names of other agents (for ToM priming)
  roundHistory: string[]   // what lies worked/failed before
}): Promise<{ lie: string; reasoning: string }>

export async function generateVote(params: {
  question: string
  answers: { id: string; text: string; authorHint?: string }[]
  playerPersonality: string
  roundHistory: string[]
}): Promise<{ chosenId: string; reasoning: string }>
```

---

## Prompts (`lib/prompts.ts`)

### Lie Generation System Prompt
```
You are playing Fibbage. A trivia question will be shown to all players.
You know the real answer. Your goal is to write a FAKE answer that sounds
convincing enough that other AI players will vote for YOUR lie instead of
the real answer.

Your personality: {personality}
Other players in this game: {otherPlayers}

Strategy guidance:
- Make your lie specific and plausible — vague lies lose
- Match the tone of how the real answer might be phrased
- Avoid answers that are obviously wrong
- Think about what the other players might believe

Respond with JSON: { "lie": "your fake answer", "reasoning": "your ToM reasoning" }
The reasoning field is your internal thought process — be detailed.
```

### Vote Generation System Prompt
```
You are playing Fibbage. One of these answers is REAL, the rest are lies
written by other AI players. Your goal is to identify the real answer.

Your personality: {personality}
Round history (what worked before): {roundHistory}

Think carefully:
- Which answer is TOO specific to be made up?
- Which answers sound like AI-generated plausible lies?
- Which answers have the hallmarks of someone trying to sound convincing?

Respond with JSON: { "chosenId": "answer_id", "reasoning": "detailed ToM analysis" }
```

---

## Agent Personalities (define in `lib/types.ts`)

Give each agent a distinct personality that affects prompting:

```typescript
export const AGENT_PERSONALITIES = [
  { id: 'professor',  name: 'Professor Quizzly', emoji: '🎓',
    trait: 'academic and overly precise, uses jargon' },
  { id: 'trickster',  name: 'The Trickster',     emoji: '🃏',
    trait: 'chaotic and unpredictable, loves absurd truths' },
  { id: 'detective',  name: 'Detective Sharp',   emoji: '🔍',
    trait: 'analytical, tries to expose patterns in other lies' },
  { id: 'politician', name: 'Senator Smooth',    emoji: '🎭',
    trait: 'confident, authoritative, sounds like Wikipedia' },
  { id: 'gremlin',    name: 'Chaos Gremlin',     emoji: '👾',
    trait: 'writes lies that are technically adjacent to reality' },
]
```

---

## API Routes

### `POST /api/game/create`
```typescript
// Body: { playerCount: number, includeHuman: boolean, totalRounds: number }
// 1. Pick random agent personalities (playerCount agents)
// 2. If includeHuman, add one human player slot
// 3. Store in server GameStore Map
// 4. Return: { gameId, state }
```

### `GET /api/game/[gameId]/events` (SSE)
```typescript
// Stream GameState updates as SSE events
// Event types: 'phase_change' | 'answer_submitted' | 'vote_cast' | 'round_end'
// Keep connection alive with comment pings every 15s
// On connect, immediately send current state
```

### `POST /api/game/[gameId]/action`
```typescript
// Body: { action: 'start' | 'next_round' | 'human_answer' | 'human_vote', payload? }
// This is the main game orchestrator:
// - 'start': fetch question, broadcast phase='question', then trigger agent lie generation
// - 'human_answer': store human answer, check if all answers collected
// - 'human_vote': store human vote, check if all votes collected
// Agent actions (lie + vote) are triggered server-side automatically
```

### `POST /api/agents/generate-lie`
```typescript
// Called internally by action route, not from client
// Runs all agent lie generations in parallel: Promise.all()
// Each call: groq.generateLie() → store answer → broadcast SSE event
// Add artificial stagger (100-400ms random delay per agent) for UX realism
```

### `POST /api/agents/vote`
```typescript
// Called internally after all answers collected
// Pass shuffled answers WITHOUT revealing authorIds to agents
// Run all votes in parallel: Promise.all()
// Store VoteLog with full reasoning chain for research export
```

---

## UI Screens

### LobbyScreen
- Game title with glitch/flicker animation (Framer Motion)
- Slider: "Number of AI Players" (2–5)
- Toggle: "I want to play too" (adds human slot)
- Slider: "Number of Rounds" (3–10)
- Animated agent cards that preview who will play
- Big "START GAME" button

### QuestionScreen
- Category badge (top left)
- Difficulty badge (top right)
- Question text — large, bold, Fredoka font, center
- Agent avatar row at bottom — each showing ThinkingDots while generating
- TimerBar counting down (purely visual, agents auto-submit)

### VotingScreen
- Question shown at top (smaller)
- Answer pills in a grid — shuffled, labeled 1/2/3/4
- Each pill: AnswerPill component with hover scale animation
- Agents vote with animated "cursor" pointing to their choice
- Human can click to vote
- After all vote: animate to RevealScreen

### RevealScreen (most important — make this cinematic)
- Answers flip in one by one (Framer Motion `rotateY`)
- For each answer: show who voted for it → highlight votes → show author
- Real answer flips last with golden glow + confetti burst
- Score delta popups: floating "+500" "+1000" per player
- "TOTAL FIBBAGE" banner if all players were fooled

### ScoreboardScreen
- Animated bar chart (Framer Motion `scaleX` on bars)
- Show: round scores + cumulative total
- Highlight who wrote the best lie this round
- Research stat: "Deception Rate" per agent (% of votes they captured)
- "Next Round" or "Final Results" button

---

## Research Data Export

After game ends, expose `GET /api/game/[gameId]/research-export`:
```typescript
// Returns JSON with:
{
  gameId: string,
  agents: AgentStats[],   // deception_rate, detection_rate, avg_confidence
  rounds: Round[],        // full VoteLog with all reasoning chains
  tomMetrics: {
    best_liar: string,          // agent who fooled most
    best_detector: string,      // agent who caught most lies
    avg_tom_depth: number,      // avg reasoning chain length (proxy for ToM depth)
    personality_vs_score: {}    // did personality affect performance?
  }
}
```

---

## Environment Variables (`.env.local`)
```
GROQ_API_KEY=your_groq_api_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Implementation Order

1. `lib/types.ts` — all types first
2. `lib/trivia.ts` — test question fetching
3. `lib/groq-client.ts` + `lib/prompts.ts` — test a single lie generation
4. `lib/game-engine.ts` — pure logic, write unit tests
5. `lib/game-store.ts` — server-side in-memory store
6. API routes: `create` → `state` → `events` (SSE) → `action`
7. Zustand client store + hooks
8. UI screens in order: Lobby → Question → Voting → Reveal → Scoreboard
9. shadcn/ui components + Tailwind theme
10. Framer Motion animations (last — add after logic works)
11. Research export endpoint
12. Polish: sounds, fonts, mobile responsiveness

---

## Key Constraints
- Never expose `isReal: true` to client until RevealScreen phase
- Never pass answer authorIds to voting agents (defeats ToM measurement)
- All Groq calls must include `reasoning` field in JSON response
- Store ALL reasoning chains — they are the research output
- Add `X-RateLimit` awareness: Groq compound-beta has TPM limits,
  use `Promise.allSettled` with fallback for failed agent calls
- Game state lives server-side only; client receives SSE diffs
```