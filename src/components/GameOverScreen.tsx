import type { Dispatch } from 'react'
import { History, RotateCcw, Trophy } from 'lucide-react'
import type { GameAction, GameState } from '../types/game'

interface GameOverScreenProps {
  state: GameState
  dispatch: Dispatch<GameAction>
}

export function GameOverScreen({ state, dispatch }: GameOverScreenProps) {
  const ranked = [...state.players].sort((a, b) => b.score - a.score)
  const podium = ranked.slice(0, 3)
  const totalRounds = state.round?.config.totalRounds ?? 0

  const rematch = () => {
    dispatch({ type: 'RESET_GAME' })
    dispatch({ type: 'START_GAME', totalRounds })
  }

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-lg flex-col px-4 py-6">
      <header className="text-center">
        <Trophy className="mx-auto h-12 w-12 text-amber-400" />
        <p className="mt-3 text-xs font-black uppercase tracking-[0.25em] text-amber-400">
          Fin de la partida
        </p>
        <h1 className="mt-2 text-3xl font-black text-white">Podio final</h1>
      </header>

      <section className="mt-6 grid grid-cols-3 items-end gap-2" aria-label="Podio">
        {[podium[1], podium[0], podium[2]].map((player, visualIndex) => {
          if (!player) return null
          const actualPosition = visualIndex === 0 ? 2 : visualIndex === 1 ? 1 : 3
          const height = actualPosition === 1 ? 'h-36' : actualPosition === 2 ? 'h-28' : 'h-24'
          return (
            <div key={player.id} className="text-center">
              <span className="mb-2 block truncate text-sm font-black text-white">{player.name}</span>
              <div className={`flex ${height} flex-col items-center justify-center rounded-t-2xl border border-slate-700 bg-slate-900`}>
                <strong className="text-2xl font-black text-amber-300">#{actualPosition}</strong>
                <span className="mt-1 text-sm font-bold text-slate-300">{player.score} pts</span>
              </div>
            </div>
          )
        })}
      </section>

      <section className="mt-6">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-black uppercase tracking-widest text-slate-400">
          <History className="h-4 w-4" /> Historial
        </h2>
        <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
          {[...state.history].reverse().map((entry) => {
            const winnerNames = entry.winnerIds
              .map((winnerId) => state.players.find((player) => player.id === winnerId)?.name)
              .filter(Boolean)
              .join(' y ')
            return (
              <div
                key={entry.roundNumber}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-3"
              >
                <span className="font-bold text-slate-300">Ronda {entry.roundNumber}</span>
                <span className="text-right text-sm font-bold text-white">{winnerNames || 'Sin ganador'}</span>
              </div>
            )
          })}
        </div>
      </section>

      <div className="mt-auto grid grid-cols-1 gap-3 pt-5 sm:grid-cols-2">
        <button
          type="button"
          onClick={rematch}
          className="flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-indigo-500 px-4 font-black text-white active:scale-[0.99]"
        >
          <RotateCcw className="h-5 w-5" />
          Revancha
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: 'RESET_GAME' })}
          className="flex min-h-14 items-center justify-center rounded-2xl border border-slate-700 bg-slate-900 px-4 font-black text-slate-200 active:scale-[0.99]"
        >
          Volver al lobby
        </button>
      </div>
    </main>
  )
}
