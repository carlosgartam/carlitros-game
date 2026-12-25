import type { Dispatch } from 'react'
import { CheckCircle2, Play, Users } from 'lucide-react'
import type { GameAction, GameState } from '../types/game'

interface LobbyScreenProps {
  state: GameState
  dispatch: Dispatch<GameAction>
  totalRounds: number
  onTotalRoundsChange: (rounds: number) => void
}

const COLOR_STYLES = {
  indigo: 'border-indigo-500/40 bg-indigo-500/10',
  emerald: 'border-emerald-500/40 bg-emerald-500/10',
  amber: 'border-amber-500/40 bg-amber-500/10',
  rose: 'border-rose-500/40 bg-rose-500/10',
} as const

export function LobbyScreen({
  state,
  dispatch,
  totalRounds,
  onTotalRoundsChange,
}: LobbyScreenProps) {
  const allReady = state.players.every((player) => player.isReady)

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-lg flex-col px-4 py-5 sm:py-8">
      <header className="mb-6 flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-500 text-white shadow-lg shadow-indigo-950/40">
          <Users className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-400">Pass & play</p>
          <h1 className="text-2xl font-black text-white">Carlitros Game</h1>
        </div>
      </header>

      <section className="space-y-3" aria-label="Jugadores">
        {state.players.map((player, index) => (
          <div
            key={player.id}
            className={`flex items-center gap-2 rounded-2xl border p-3 ${COLOR_STYLES[player.color]}`}
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-950/70 text-sm font-black text-white">
              {index + 1}
            </span>
            <input
              aria-label={`Nombre del jugador ${index + 1}`}
              type="text"
              maxLength={24}
              value={player.name}
              onChange={(event) =>
                dispatch({
                  type: 'SET_PLAYER_NAME',
                  playerId: player.id,
                  name: event.target.value,
                })
              }
              className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-3 text-base font-semibold text-white outline-none focus:border-indigo-400"
            />
            <button
              type="button"
              onClick={() => dispatch({ type: 'TOGGLE_READY', playerId: player.id })}
              className={`min-h-11 rounded-xl px-3 text-sm font-bold active:scale-[0.98] ${
                player.isReady
                  ? 'bg-emerald-500 text-slate-950'
                  : 'border border-slate-600 bg-slate-800 text-slate-200'
              }`}
              aria-pressed={player.isReady}
            >
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                {player.isReady ? 'Listo' : 'Preparado'}
              </span>
            </button>
          </div>
        ))}
      </section>

      <section className="mt-5 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <label className="mb-3 block text-sm font-bold text-slate-200" htmlFor="round-count">
          Número de rondas
        </label>
        <div id="round-count" className="grid grid-cols-3 gap-2">
          {[3, 5, 8].map((rounds) => (
            <button
              key={rounds}
              type="button"
              onClick={() => onTotalRoundsChange(rounds)}
              className={`min-h-12 rounded-xl border text-base font-black active:scale-[0.98] ${
                totalRounds === rounds
                  ? 'border-indigo-400 bg-indigo-500 text-white'
                  : 'border-slate-700 bg-slate-950 text-slate-300'
              }`}
              aria-pressed={totalRounds === rounds}
            >
              {rounds}
            </button>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={() => dispatch({ type: 'START_GAME', totalRounds })}
        disabled={!allReady}
        className="mt-auto flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-500 px-5 text-lg font-black text-white shadow-lg shadow-indigo-950/30 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
      >
        <Play className="h-5 w-5" fill="currentColor" />
        Empezar partida
      </button>
    </main>
  )
}
