# Fibbage E2E Tests

Comprehensive end-to-end test suite using Playwright to ensure the Fibbage game works correctly across all phases and features.

## Test Organization

```
tests/
├── e2e/
│   ├── critical/
│   │   ├── full-game-round.spec.ts        # Complete game flow (7 phases)
│   │   ├── agent-participation.spec.ts     # Agent behavior & scoring
│   │   └── research-data-capture.spec.ts   # Theory of Mind data capture
│   ├── security/
│   │   └── answer-security.spec.ts         # isReal flag protection
│   ├── pages/                              # Page Object Models
│   │   ├── LobbyPage.ts
│   │   ├── QuestionPage.ts
│   │   ├── VotingPage.ts
│   │   ├── RevealPage.ts
│   │   └── ScoreboardPage.ts
│   └── fixtures/
│       └── game.ts                         # Game API helpers
├── playwright.config.ts                    # Playwright configuration
└── README.md                               # This file
```

## Running Tests

### Install Playwright

```bash
npm install
npx playwright install
```

### Run All Tests

```bash
npm run test:e2e
```

### Run Specific Test Suite

```bash
# Full game round
npx playwright test tests/e2e/critical/full-game-round.spec.ts

# Agent participation
npx playwright test tests/e2e/critical/agent-participation.spec.ts

# Research data
npx playwright test tests/e2e/critical/research-data-capture.spec.ts

# Security
npx playwright test tests/e2e/security/answer-security.spec.ts
```

### Run in Different Modes

```bash
# Headed mode (see browser)
npm run test:e2e:headed

# Debug mode (interactive inspector)
npm run test:e2e:debug

# UI mode (test dashboard)
npm run test:e2e:ui

# View HTML report
npm run test:e2e:report
```

### Run Single Test

```bash
npx playwright test -g "should complete full game round"
```

### Run with Specific Configuration

```bash
# Run with retries
npx playwright test --retries 2

# Run with slow-mo (500ms between actions)
npx playwright test --headed --slow-mo=500
```

## Test Suites

### Critical Path Tests

#### `full-game-round.spec.ts`
Tests the complete game flow from lobby through scoreboard:
- **Lobby Phase**: Game creation, player display, game start
- **Question Phase**: Question display, answer submission
- **Collecting Phase**: Agents generate lies
- **Voting Phase**: All players vote
- **Reveal Phase**: Answers and authors revealed
- **Scoreboard Phase**: Scores displayed, next round available
- **Round 2**: Verify multi-round flow works

**Tests**: 2
- "should complete full game round: lobby → question → voting → reveal → scoreboard"
- "should handle game finish after last round"

#### `agent-participation.spec.ts`
Ensures agents participate correctly and scoring works:
- Agents generate lies during collecting phase
- Agents vote during voting phase with reasoning
- Scoring logic applies correctly (+1000, +500, +500 TOTAL FIBBAGE)
- Different agent personalities generate different reasoning

**Tests**: 5
- Agent lie generation
- Agent voting
- Scoring accuracy
- Reasoning chain capture
- Personality differentiation

#### `research-data-capture.spec.ts`
Verifies research data for Theory of Mind analysis:
- Complete voteReasoningLog captured
- Agent reasoning chains preserved
- Fooling metrics tracked (ToM correctness)
- Question metadata included in export

**Tests**: 4
- Research data structure validation
- Agent reasoning preservation
- ToM correctness tracking
- Question metadata capture

### Security Tests

#### `answer-security.spec.ts`
Ensures game security constraints are maintained:
- `isReal` flag NOT exposed during voting phase
- `isReal` flag IS exposed during reveal phase
- Answer authors protected until reveal
- UI doesn't leak answer truth via data attributes
- Answers properly shuffled

**Tests**: 5
- isReal flag protection during voting
- isReal flag exposure during reveal
- Author identity protection
- UI data attribute security
- Answer shuffling

## Page Object Models

Page objects abstract away UI selectors and provide clean methods for test interactions.

### LobbyPage
- `goto(gameId)` - Navigate to game lobby
- `getGameId()` - Get displayed game ID
- `getPlayerCount()` - Count players
- `startGame()` - Click start button
- `isLobbyPhase()` - Verify phase

### QuestionPage
- `getQuestion()` - Get question text
- `getCategory()` - Get question category
- `submitAnswer(answer)` - Submit human answer
- `isQuestionPhase()` - Verify phase
- `waitForCollectingPhase()` - Wait for agents

### VotingPage
- `getAnswerCount()` - Number of answers presented
- `getAnswerText(index)` - Get specific answer text
- `voteForAnswer(index)` - Vote for answer
- `isVotingPhase()` - Verify phase
- `waitForRevealPhase()` - Wait for reveal

### RevealPage
- `waitForAllAnswersRevealed()` - Wait for reveal animation
- `getRealAnswerIsVisible()` - Check if real is shown
- `getAnswerCount()` - Count revealed answers
- `getAuthorName(index)` - Get answer author
- `getVoteCount(index)` - Get votes per answer
- `proceedToScoreboard()` - Continue to scores
- `isRevealPhase()` - Verify phase

### ScoreboardPage
- `getPlayerCount()` - Count players
- `getPlayerScore(index)` - Get player's score
- `getRoundNumber()` - Get current round number
- `continueToNextRound()` - Click next round
- `finishGame()` - End game
- `hasNextRoundButton()` - Check if more rounds
- `hasFinishButton()` - Check if game over
- `isScoreboardPhase()` - Verify phase

## Fixtures

### Game API Helpers (`tests/fixtures/game.ts`)

```typescript
// Create game via API
const game = await createGame(request, {
  humanName: 'TestPlayer',
  agentCount: 2,
  totalRounds: 3,
})

// Get current game state
const state = await getGameState(request, gameId)

// Send game action
await sendGameAction(request, gameId, 'submit_answer', {
  answer: 'My lie'
})

// Export research data
const research = await getResearchExport(request, gameId)
```

## Test Configuration

### Playwright Config (`playwright.config.ts`)

- **Browser**: Chromium
- **Timeout**: 10s per action, 30s per navigation
- **Screenshot**: On failure only
- **Video**: On failure only
- **Trace**: On first retry
- **Base URL**: http://localhost:3000
- **Retries**: 2 in CI, 0 locally
- **Workers**: 1 in CI, auto locally

## Debugging

### View Trace
```bash
npx playwright show-trace artifacts/trace.zip
```

### Screenshots
```bash
# View screenshots from test run
open artifacts/
```

### Video
```bash
# Videos saved on failure
open artifacts/videos/
```

### HTML Report
```bash
npm run test:e2e:report
```

## CI/CD Integration

Tests automatically run in GitHub Actions. For local setup:

```bash
# Install test dependencies
npm install

# Install browser binaries
npx playwright install

# Run tests (requires dev server on port 3000)
npm run dev &
npm run test:e2e
```

## Common Issues

### "Connection refused"
Dev server not running. Start with `npm run dev` first.

### "Timeout waiting for locator"
- Locator selector might be wrong (check `data-testid`)
- Element might not exist in current phase
- Wait for correct phase before interacting

### "Test is flaky"
- Use `test.fixme()` to quarantine
- Add `await page.waitForLoadState('networkidle')`
- Avoid arbitrary `waitForTimeout()` calls

### "Agent answers not generating"
- Check Groq API key in `.env.local`
- Verify `GROQ_API_KEY=sk-proj-...` is set
- Check PM2 logs: `pm2 logs`

## Best Practices

✅ **Do:**
- Use Page Object Models for selectors
- Wait for network/load state between actions
- Use data-testid attributes
- Capture screenshots at key moments
- Test complete user journeys

❌ **Don't:**
- Hardcode selectors in tests
- Use arbitrary setTimeout
- Click before element is stable
- Test implementation details
- Ignore flaky tests (quarantine instead)

## Future Enhancements

- [ ] Multi-round stress test (10+ rounds)
- [ ] Concurrent player tests (multiple browsers)
- [ ] Performance benchmarks
- [ ] Accessibility (a11y) tests
- [ ] Mobile device testing
- [ ] API-only integration tests
