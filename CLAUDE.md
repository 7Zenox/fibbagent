# CLAUDE.md — Fibbage LLM: Theory of Mind Party Game

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Quick Start](#quick-start)
4. [Project Structure](#project-structure)
5. [Core Game Concepts](#core-game-concepts)
6. [PM2 Service Management](#pm2-service-management)
7. [API Quick Reference](#api-quick-reference)
8. [Development Workflows](#development-workflows)
9. [Critical Constraints](#critical-constraints)
10. [Research Data Export](#research-data-export)
11. [Troubleshooting](#troubleshooting)
12. [Further Reading](#further-reading)

---

## Project Overview

**Fibbage LLM** is an interactive party game where players write lies to fool opponents. The game integrates Groq API to generate AI agent answers and uses advanced prompting to capture how LLMs reason about other players — measuring **Theory of Mind (ToM)** capabilities.

### Research Goal

Investigate whether LLMs can develop and maintain models of other agents' knowledge, beliefs, and reasoning patterns over multiple rounds of interaction. We capture complete reasoning chains to analyze:

- How agents predict other players' answers
- Whether agents reason about deception detection
- How agents weight social reasoning in decision-making

### Quick Links

- **Game Flow**: Lobby → Question → Collecting Lies → Voting → Reveal → Scoreboard
- **Live App**: `http://localhost:3000`
- **API Base**: `http://localhost:3000/api/game`
- **Research Export**: `/api/game/[gameId]/research-export`

---

## Tech Stack

| Component | Version | Purpose |
|-----------|---------|---------|
| **Framework** | Next.js 16.1.7 | React framework with SSE streaming support |
| **Language** | TypeScript 5 | Type-safe game logic and APIs |
| **UI Framework** | React 19 | Component rendering and event handling |
| **Styling** | Tailwind CSS v4 | Utility-first styling system |
| **Animations** | Framer Motion | Smooth UI transitions and phase animations |
| **State Management** | Zustand | Lightweight client-side game state |
| **LLM Provider** | Groq (compound-beta) | Fast token generation for agents |
| **Process Manager** | PM2 | Service lifecycle management (dev/prod) |

### Key Dependencies

- **@types/node**, **@types/react**: TypeScript definitions
- **clsx**, **tailwind-merge**: CSS utility merging
- **he**: HTML entity decoding for trivia questions (OpenTDB API)
- **groq-sdk**: Official Groq SDK for API calls

---

## Quick Start

### 1. Installation

```bash
# Clone repository
git clone <repo-url>
cd fibbagent

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local  # (or create manually)
```

### 2. Environment Setup

Create `.env.local` in project root:

```bash
# Required: Groq API key (get from console.groq.com)
GROQ_API_KEY=sk-proj-...

# Optional: Override app URL (default: http://localhost:3000)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Start Dev Server

```bash
npm run dev

# Or using PM2 (recommended for production-like testing):
pm2 start ecosystem.config.cjs
pm2 logs fibbagent-3000
```

Visit `http://localhost:3000` and create a game!

---

## Project Structure

```
fibbagent/
├── app/                           # Next.js app directory
│   ├── api/game/
│   │   ├── route.ts              # POST /api/game (create game)
│   │   └── [gameId]/
│   │       ├── route.ts          # GET /api/game/:id (game state)
│   │       ├── action/route.ts   # POST /api/game/:id/action (game orchestrator)
│   │       ├── events/route.ts   # GET /api/game/:id/events (SSE stream)
│   │       └── research-export/route.ts  # GET /api/game/:id/research-export
│   ├── components/                # React components (lobby, question, voting, etc.)
│   ├── layout.tsx                 # Root layout
│   └── page.tsx                   # Home page
├── lib/
│   ├── types.ts                   # Game types (GamePhase, Player, Answer, Round, etc.)
│   ├── game-engine.ts             # Scoring logic (+1000 for real, +500 per fool, +500 TOTAL FIBBAGE)
│   ├── game-store.ts              # In-memory game state + SSE subscription mgmt
│   ├── groq-client.ts             # Groq API integration (generateLie, generateVote)
│   ├── prompts.ts                 # Theory of Mind system/user prompts
│   └── constants.ts               # Game constants (5 agent personalities, etc.)
├── public/                        # Static assets
├── ecosystem.config.cjs           # PM2 configuration
├── next.config.ts                 # Next.js configuration
├── package.json                   # Dependencies and scripts
├── tsconfig.json                  # TypeScript configuration
└── CLAUDE.md                      # This file
```

### Key Modules Explained

**`lib/types.ts`** — Core game interfaces:
- `GamePhase`: 7 phases (lobby, question, collecting, voting, reveal, scoreboard, finished)
- `Player`: Human and AI agents with score, model, personality
- `Answer`: Contains text, isReal flag (NEVER expose to client until reveal), votedBy, reasoningChain
- `Round`: Question, realAnswer, answers[], voteReasoningLog (complete ToM audit trail)

**`lib/game-engine.ts`** — Game scoring and reveal logic:
- `calculateRoundScores()`: +1000 for voting real, +500 per person fooled, +500 TOTAL FIBBAGE bonus
- `selectAnswerOrder()`: Shuffles answers before presenting (preserves isReal flag server-side)

**`lib/groq-client.ts`** — Groq integration:
- `generateLie()`: Groq API call to create plausible false answer (captures reasoningChain)
- `generateVote()`: Groq call to vote on answers + reasoning

**`lib/game-store.ts`** — Game state:
- In-memory Map of game ID → GameState
- SSE subscription management (players listening to /api/game/:id/events)
- Real-time updates on phase transitions

**`lib/prompts.ts`** — Theory of Mind prompting:
- System prompt guides agents to reason about other players
- Includes player traits, history of votes, known preferences
- Captures full reasoning chain for ToM analysis

---

## Core Game Concepts

### Game Phases (Sequence)

1. **Lobby** — Players join, set names/avatars. Game waits for start signal.
2. **Question** — Category and difficulty announced. Real trivia question displayed to all (OpenTDB API).
3. **Collecting** — Players write lies (agents call Groq). Real answer also presented. Answers shuffled.
4. **Voting** — Players vote on which is real. Agents reason about deception + ToM (Groq call).
5. **Reveal** — Voted answers shown. Author revealed. Real answer revealed. Votes tallied.
6. **Scoreboard** — Round scores shown. Final scores updated.
7. **Finished** — Game ends after N rounds. Final leaderboard displayed.

### Scoring System

| Action | Points |
|--------|--------|
| Vote for real answer | +1000 |
| Fool someone with your lie | +500 per person |
| TOTAL FIBBAGE bonus | +500 (if ALL other agents fooled) |

### Agent Personalities

Agents reason differently based on personality (defined in `AGENT_PERSONALITIES`):

- **Professor Quizzly** (🎓): Academic, precise, uses jargon
- **Trickster Tang** (🎭): Deceptive, mimics others' lies
- **Analyst Andy** (📊): Logical, statistical reasoning
- **Artist Ada** (🎨): Creative, emotional reasoning
- **Detective Dee** (🔍): Suspicious, finds inconsistencies

Each personality has unique prompting to generate Theory of Mind reasoning.

### The isReal Flag (CRITICAL)

- Server-side: Marked on every Answer
- Client-side: **NEVER exposed before reveal phase**
- Voting phase: Agents receive all answers WITHOUT isReal flag
- Reveal phase: Flag exposed to all players
- Research export: Full voteReasoningLog captures why agents voted (without seeing flag)

---

## PM2 Service Management

### Start/Stop Commands

```bash
# First run (creates PM2 process)
pm2 start ecosystem.config.cjs && pm2 save

# After changes, restart
pm2 restart fibbagent-3000

# View status
pm2 status

# View logs
pm2 logs fibbagent-3000
pm2 logs                      # All logs

# Monitor (CPU, memory, etc.)
pm2 monit

# Stop/restart
pm2 stop fibbagent-3000
pm2 restart all
pm2 stop all
```

### Service Info

| Port | Name | Type | Script |
|------|------|------|--------|
| 3000 | fibbagent-3000 | Next.js | `node_modules/next/dist/bin/next dev -p 3000` |

### Claude Command Shortcuts

All PM2 commands are aliased in `.claude/commands/` for quick invocation:

- `/pm2-all` — Start all services
- `/pm2-3000` — Start Next.js + view logs
- `/pm2-logs` — View all logs
- `/pm2-status` — Check status
- `/pm2-3000-stop`, `/pm2-3000-restart` — Stop/restart single service
- `/pm2-all-stop`, `/pm2-all-restart` — Stop/restart all

---

## API Quick Reference

### Create Game

```bash
POST /api/game
Content-Type: application/json

{
  "humanName": "Alice",
  "agentCount": 2,
  "totalRounds": 3
}

# Response:
{
  "id": "game-abc123",
  "phase": "lobby",
  "players": [...],
  "rounds": [],
  "currentRound": 0,
  "totalRounds": 3,
  "humanPlayerId": "player-xyz"
}
```

### Get Game State

```bash
GET /api/game/game-abc123

# Returns full GameState (including isReal flags if human is authorized)
```

### Send Game Action

```bash
POST /api/game/game-abc123/action
Content-Type: application/json

{
  "playerId": "player-xyz",
  "action": "submit_answer" | "vote" | "start_game" | "next_round",
  "payload": { "answer": "..." } | { "answerId": "..." } | {}
}
```

### Stream Events (SSE)

```bash
GET /api/game/game-abc123/events

# Server sends events as JSON:
# event: phase_change
# data: {"phase": "voting", ...}
```

### Export Research Data

```bash
GET /api/game/game-abc123/research-export

# Returns voteReasoningLog with all voting reasoning and ToM analysis
```

---

## Development Workflows

### How to: Test Lie Generation Locally

1. Start dev server: `npm run dev`
2. Create a game with at least 1 agent
3. Advance to "collecting" phase
4. Check PM2 logs: `pm2 logs fibbagent-3000 | grep "Groq"`
5. Verify generated lies appear in game state
6. Check `reasoningChain` field in answer objects

### How to: Debug Voting Logic

1. In `lib/groq-client.ts`, add console.log in `generateVote()`
2. Check logs: `pm2 logs | grep "Vote reasoning"`
3. Inspect voteReasoningLog in Round object (captured after voting phase)
4. Verify all players' reasoning chains are captured

### How to: Add a New Game Phase

1. Update `GamePhase` type in `lib/types.ts`
2. Add phase transition logic in `lib/game-store.ts`
3. Add UI component in `app/components/`
4. Update orchestrator in `app/api/game/[gameId]/action/route.ts`
5. Add SSE event emission in `app/api/game/[gameId]/events/route.ts`

### How to: Customize Agent Personality

1. Edit `AGENT_PERSONALITIES` in `lib/constants.ts`
2. Update prompts in `lib/prompts.ts` to match personality
3. Test with `npm run dev` and inspect reasoning in logs

### How to: Run a Multi-Round Research Session

1. Create game with 3+ agents, 5 rounds
2. Play through all rounds
3. Export research data: `GET /api/game/:id/research-export`
4. Analyze voteReasoningLog for ToM reasoning patterns

### How to: Monitor Groq Rate Limits

Groq has rate limits (typically 30 requests/min for free tier). Monitor:

```bash
pm2 logs | grep "429\|rate_limit"
```

If rate limited, implement backoff in `lib/groq-client.ts`:

```typescript
if (error.status === 429) {
  await sleep(5000);  // Wait 5s before retry
}
```

---

## Critical Constraints

### ⚠️ Never Expose `isReal` Before Reveal Phase

- **Why**: Destroys game mechanic (lying detection becomes trivial)
- **Violation**: Returning `isReal` in API during voting phase would break research
- **Check**: API responses during voting must strip `isReal` from client payload

### ⚠️ Capture All Reasoning Chains

- **Why**: Complete audit trail required for ToM analysis
- **Requirement**: Every `generateLie()` and `generateVote()` call must capture `reasoningChain`
- **Storage**: VoteLog stores reasoning; Round stores all per-vote logs
- **Export**: Research export must include all chains (never redacted)

### ⚠️ Shuffle Answers Before Presenting

- **Why**: Agents can't rely on answer position to infer truth
- **Implementation**: `selectAnswerOrder()` in game-engine.ts must shuffle before voting phase
- **Constraint**: Preserve Answer objects (with isReal); only change display order

### ⚠️ Handle Groq API Errors Gracefully

- **Why**: Rate limits, timeouts, API changes can occur
- **Requirement**: Implement retry logic with exponential backoff
- **Fallback**: Generate fallback lie if API fails (e.g., "I think I'm right")

### ⚠️ Secure Game State (In-Memory)

- **Current**: Games stored in memory (lost on server restart)
- **Future**: Consider database persistence for long-running studies
- **Security**: Don't expose full GameState to unauthorized clients (use humanPlayerId check)

---

## Research Data Export

The research export endpoint (`GET /api/game/:id/research-export`) returns a structured object optimized for Theory of Mind analysis:

### Export Structure

```json
{
  "gameId": "game-abc123",
  "metadata": {
    "createdAt": 1708000000000,
    "players": [
      { "id": "player-1", "name": "Alice", "type": "human" },
      { "id": "agent-1", "name": "Professor Quizzly", "type": "agent", "personality": "professor" }
    ]
  },
  "rounds": [
    {
      "roundNumber": 1,
      "question": "What is the capital of France?",
      "category": "geography",
      "voteReasoningLog": [
        {
          "voterId": "agent-1",
          "chosenAnswerId": "answer-A",
          "reasoning": "The wording seemed academic, matching Professor Quizzly's style...",
          "correct": true,
          "fooledBy": null
        }
      ]
    }
  ]
}
```

### Analysis Dimensions

- **Accuracy**: How often does agent vote correctly?
- **Theory of Mind**: Does reasoning mention other players?
- **Deception Detection**: Does agent identify lies by writing style?
- **Learning**: Do reasoning patterns improve across rounds?

---

## Troubleshooting

### Dev Server Won't Start

```bash
# Check if port 3000 is in use
lsof -i :3000

# Kill process if needed
kill -9 <PID>

# Restart
npm run dev
```

### Groq API Returns 401

- Check `GROQ_API_KEY` in `.env.local`
- Verify key is from console.groq.com (not OpenAI key)
- Key format should start with `sk-proj-`

### SSE Events Not Streaming

- Check browser DevTools → Network tab → look for `/api/game/.../events` request
- Verify response status is 200 (not 404 or 500)
- Check PM2 logs for server-side errors: `pm2 logs`
- Ensure event is being emitted in `lib/game-store.ts`

### Agent Lies Don't Appear

- Check PM2 logs for Groq errors: `pm2 logs | grep -i groq`
- Verify `generateLie()` is called in action handler
- Check game phase is "collecting" when answer is submitted
- Inspect voteReasoningLog: if empty, Groq call may have failed silently

### Scores Not Calculating

- Verify `calculateRoundScores()` is called after voting phase
- Check game-engine scoring logic (+1000, +500, +500 TOTAL FIBBAGE)
- Inspect round.voteReasoningLog to confirm votes were recorded
- Test with manual curl request to understand state at each phase

### Performance Issues at Scale

- Monitor PM2: `pm2 monit`
- Check Groq latency: add `Date.now()` timestamps in groq-client.ts
- If >100ms per Groq call, may be rate limited (implement backoff)
- Consider moving game-store to database for 1000+ concurrent games

---

## Further Reading

- **Detailed Architecture**: See `/docs/claude.md` for comprehensive module documentation
- **Groq Docs**: https://console.groq.com/docs
- **Theory of Mind Research**: Look for voteReasoningLog analysis in research-export
- **Next.js SSE**: https://nextjs.org/docs/app/building-your-application/routing/route-handlers#streaming
- **OpenTDB API**: https://opentdb.com/api_config.php (trivia questions source)

### Key Files Map

| Task | File(s) |
|------|---------|
| Add game phase | `lib/types.ts`, `lib/game-store.ts`, `app/components/` |
| Change scoring | `lib/game-engine.ts` only |
| Modify agent personality | `lib/constants.ts`, `lib/prompts.ts` |
| Debug SSE | `app/api/game/[gameId]/events/route.ts` |
| Analyze ToM | `/api/game/[gameId]/research-export` |
| Fix Groq errors | `lib/groq-client.ts` |

---

**Last Updated**: 2026-03-21
