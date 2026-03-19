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
  { id: 'professor', name: 'Professor Quizzly', emoji: '🎓',
    trait: 'academic and overly precise, uses jargon' },
  { id: 'trickster', name: 'The Trickster', emoji: '🃏',
    trait: 'chaotic and unpredictable, loves absurd truths' },
  { id: 'detective', name: 'Detective Sharp', emoji: '🔍',
    trait: 'analytical, tries to expose patterns in other lies' },
  { id: 'politician', name: 'Senator Smooth', emoji: '🎭',
    trait: 'confident, authoritative, sounds like Wikipedia' },
  { id: 'gremlin', name: 'Chaos Gremlin', emoji: '👾',
    trait: 'writes lies that are technically adjacent to reality' },
]
