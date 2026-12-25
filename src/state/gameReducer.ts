import type {
  GameAction,
  GameState,
  Player,
  RoundConfig,
  RoundState,
} from '../types/game'
import { PROMPTS } from '../data/prompts'

const INITIAL_PLAYERS: Player[] = [
  {
    id: 'p1',
    name: 'Jugador 1',
    color: 'indigo',
    score: 0,
    isReady: false,
    isConnected: true,
    seatIndex: 0,
  },
  {
    id: 'p2',
    name: 'Jugador 2',
    color: 'emerald',
    score: 0,
    isReady: false,
    isConnected: true,
    seatIndex: 1,
  },
  {
    id: 'p3',
    name: 'Jugador 3',
    color: 'amber',
    score: 0,
    isReady: false,
    isConnected: true,
    seatIndex: 2,
  },
  {
    id: 'p4',
    name: 'Jugador 4',
    color: 'rose',
    score: 0,
    isReady: false,
    isConnected: true,
    seatIndex: 3,
  },
]

function buildRoundConfig(roundNumber: number, totalRounds: number): RoundConfig {
  const prompt = PROMPTS[(roundNumber - 1) % PROMPTS.length]

  return {
    roundNumber,
    totalRounds,
    type: 'PROMPT',
    title: prompt.title,
    prompt: prompt.prompt,
    timeLimitSec: prompt.timeLimitSec,
    pointsForWin: 100,
  }
}

function createRoundState(roundNumber: number, totalRounds: number): RoundState {
  return {
    config: buildRoundConfig(roundNumber, totalRounds),
    submissions: {},
    votedBy: [],
    winnerIds: [],
  }
}

export const initialGameState: GameState = {
  mode: 'LOCAL_PASS_AND_PLAY',
  phase: 'LOBBY',
  players: INITIAL_PLAYERS,
  activePlayerIndex: 0,
  round: null,
  history: [],
  updatedAt: Date.now(),
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  const now = Date.now()

  switch (action.type) {
    case 'SET_PLAYER_NAME': {
      return {
        ...state,
        players: state.players.map((p) =>
          p.id === action.playerId ? { ...p, name: action.name.trim() || p.name } : p
        ),
        updatedAt: now,
      }
    }

    case 'TOGGLE_READY': {
      return {
        ...state,
        players: state.players.map((p) =>
          p.id === action.playerId ? { ...p, isReady: !p.isReady } : p
        ),
        updatedAt: now,
      }
    }

    case 'START_GAME': {
      return {
        ...state,
        phase: 'ROUND_INTRO',
        activePlayerIndex: 0,
        players: state.players.map((p) => ({ ...p, score: 0, isReady: true })),
        round: createRoundState(1, Math.max(1, action.totalRounds)),
        history: [],
        updatedAt: now,
      }
    }

    case 'SUBMIT_ANSWER': {
      if (!state.round || state.phase !== 'PLAYING') return state
      if (state.round.submissions[action.playerId]) return state
      if (!action.value.trim()) return state
      if (!state.players.some((player) => player.id === action.playerId)) return state

      const updatedSubmissions = {
        ...state.round.submissions,
        [action.playerId]: {
          playerId: action.playerId,
          value: action.value.trim(),
          submittedAt: now,
          votesReceived: 0,
        },
      }

      const nextUnsubmitted = state.players.findIndex(
        (player) => !updatedSubmissions[player.id]
      )
      const nextPlayerIndex = nextUnsubmitted >= 0 ? nextUnsubmitted : state.activePlayerIndex

      return {
        ...state,
        activePlayerIndex: nextPlayerIndex,
        round: {
          ...state.round,
          submissions: updatedSubmissions,
        },
        updatedAt: now,
      }
    }

    case 'CAST_VOTE': {
      if (!state.round || state.phase !== 'PLAYING') return state
      if (state.round.votedBy.includes(action.voterId)) return state
      if (action.voterId === action.targetPlayerId) return state
      if (!state.round.submissions[action.targetPlayerId]) return state

      const targetSubmission = state.round.submissions[action.targetPlayerId]

      return {
        ...state,
        round: {
          ...state.round,
          submissions: {
            ...state.round.submissions,
            [action.targetPlayerId]: {
              ...targetSubmission,
              votesReceived: targetSubmission.votesReceived + 1,
            },
          },
          votedBy: [...state.round.votedBy, action.voterId],
        },
        updatedAt: now,
      }
    }

    case 'ADVANCE_PHASE': {
      if (state.phase === 'LOBBY') {
        return { ...state, phase: 'ROUND_INTRO', updatedAt: now }
      }

      if (state.phase === 'ROUND_INTRO') {
        return {
          ...state,
          phase: 'PLAYING',
          activePlayerIndex: 0,
          updatedAt: now,
        }
      }

      if (state.phase === 'PLAYING' && state.round) {
        const submittedCount = Object.keys(state.round.submissions).length
        if (
          submittedCount !== state.players.length ||
          state.round.votedBy.length !== state.players.length
        ) {
          return state
        }

        const submissions = Object.values(state.round.submissions)
        const maxVotes = submissions.reduce(
          (max, sub) => Math.max(max, sub.votesReceived),
          0
        )

        const winnerIds =
          maxVotes > 0
            ? submissions
                .filter((sub) => sub.votesReceived === maxVotes)
                .map((sub) => sub.playerId)
            : []

        const updatedPlayers = state.players.map((p) =>
          winnerIds.includes(p.id)
            ? { ...p, score: p.score + state.round!.config.pointsForWin }
            : p
        )

        const scoresSnapshot = updatedPlayers.reduce<Record<string, number>>(
          (acc, p) => {
            acc[p.id] = p.score
            return acc
          },
          {}
        )

        return {
          ...state,
          phase: 'ROUND_RESULTS',
          players: updatedPlayers,
          round: {
            ...state.round,
            winnerIds,
          },
          history: [
            ...state.history,
            {
              roundNumber: state.round.config.roundNumber,
              winnerIds,
              scoresSnapshot,
            },
          ],
          updatedAt: now,
        }
      }

      if (state.phase === 'ROUND_RESULTS' && state.round) {
        const { roundNumber, totalRounds } = state.round.config

        if (roundNumber >= totalRounds) {
          return { ...state, phase: 'GAME_OVER', updatedAt: now }
        }

        return {
          ...state,
          phase: 'ROUND_INTRO',
          activePlayerIndex: 0,
          round: createRoundState(roundNumber + 1, totalRounds),
          updatedAt: now,
        }
      }

      return state
    }

    case 'RESET_GAME': {
      return {
        ...initialGameState,
        players: state.players.map((p) => ({
          ...p,
          score: 0,
          isReady: false,
        })),
        updatedAt: now,
      }
    }

    default:
      return state
  }
}