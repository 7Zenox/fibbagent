export type GamePhase =
  | 'lobby'
  | 'question'
  | 'collecting'
  | 'voting'
  | 'reveal'
  | 'scoreboard'
  | 'finished'

export type PlayerType = 'human' | 'agent'

export interface Player {
  id: string
  name: string
  type: PlayerType
  avatar: string
  sprite: string        // path to /sprites/*.png
  score: number
  model?: string
  personality?: string
}

export interface Answer {
  playerId: string
  text: string
  isReal: boolean
  votedBy: string[]
  reasoningChain?: string
}

export interface Round {
  roundNumber: number
  question: string
  realAnswer: string
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
  answers: Answer[]
  voteReasoningLog: VoteLog[]
}

export interface VoteLog {
  voterId: string
  chosenAnswerId: string
  reasoning: string
  correct: boolean
  fooledBy?: string
}

export interface ScoreDelta {
  playerId: string
  delta: number
  reason: string
}

export interface RevealStep {
  type: 'show_answer' | 'show_votes' | 'show_author' | 'show_real'
  answerId: string
  data?: unknown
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

export interface AgentPersonality {
  id: string
  name: string
  emoji: string
  trait: string
}

export const AGENT_PERSONALITIES: AgentPersonality[] = [
  { id: 'professor', name: 'Meruem', emoji: '🎓',
    trait: 'academic and overly precise, uses jargon' },
  { id: 'trickster', name: 'Kurapika', emoji: '🃏',
    trait: 'chaotic and unpredictable, loves absurd truths' },
  { id: 'detective', name: 'Killua', emoji: '🔍',
    trait: 'analytical, tries to expose patterns in other lies' },
  { id: 'politician', name: 'Hisoka', emoji: '🎭',
    trait: 'confident, authoritative, sounds like Wikipedia' },
  { id: 'gremlin', name: 'Chrollo', emoji: '👾',
    trait: 'writes lies that are technically adjacent to reality' },
]

// Map personality id → sprite number (1-indexed, matching /public/sprites/)
export const PERSONALITY_SPRITE: Record<string, string> = {
  professor: '/sprites/1.png',
  trickster: '/sprites/2.png',
  detective: '/sprites/3.png',
  politician: '/sprites/4.png',
  gremlin:   '/sprites/5.png',
}

export const HUMAN_SPRITE = '/sprites/6.png'
