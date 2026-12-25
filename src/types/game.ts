export type GamePhase =
  | 'LOBBY'
  | 'ROUND_INTRO'
  | 'PLAYING'
  | 'ROUND_RESULTS'
  | 'GAME_OVER'

export type GameMode = 'LOCAL_PASS_AND_PLAY' | 'ONLINE_ROOM'

export type PlayerColor = 'indigo' | 'emerald' | 'amber' | 'rose'

export type RoundType = 'TRIVIA' | 'PROMPT' | 'MINIGAME' | 'VOTE'

export interface Player {
  id: string
  name: string
  avatar?: string
  color: PlayerColor
  score: number
  isReady: boolean
  isConnected: boolean
  seatIndex: 0 | 1 | 2 | 3
}

export interface RoundSubmission {
  playerId: string
  value: string
  submittedAt: number // epoch ms
  votesReceived: number
}

export interface RoundConfig {
  roundNumber: number
  totalRounds: number
  type: RoundType
  title: string
  prompt: string
  timeLimitSec?: number
  pointsForWin: number
}

export interface RoundState {
  config: RoundConfig
  submissions: Record<string, RoundSubmission> // keyed by Player['id']
  votedBy: string[] // playerIds que ya votaron en esta ronda
  winnerIds: string[]
}

export interface GameState {
  roomCode?: string
  mode: GameMode
  phase: GamePhase
  players: Player[] // máximo 4 en partida activa
  activePlayerIndex: number // útil en LOCAL_PASS_AND_PLAY
  round: RoundState | null
  history: {
    roundNumber: number
    winnerIds: string[]
    scoresSnapshot: Record<string, number>
  }[]
  updatedAt: number
}

export type GameAction =
  | { type: 'SET_PLAYER_NAME'; playerId: string; name: string }
  | { type: 'TOGGLE_READY'; playerId: string }
  | { type: 'START_GAME'; totalRounds: number }
  | { type: 'SUBMIT_ANSWER'; playerId: string; value: string }
  | { type: 'CAST_VOTE'; voterId: string; targetPlayerId: string }
  | { type: 'ADVANCE_PHASE' }
  | { type: 'RESET_GAME' }