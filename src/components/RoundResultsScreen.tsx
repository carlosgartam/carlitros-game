import type { Dispatch } from 'react'
import { ArrowRight, Crown, Trophy } from 'lucide-react'
import type { GameAction, GameState } from '../types/game'

interface RoundResultsScreenProps {
  state: GameState
  dispatch: Dispatch<GameAction>
}

export function RoundResultsScreen({ state, dispatch }: RoundResultsScreenProps) {
  const round = state.round
  if (!round) return null

  const winners = state.players.filter((player) => round.winnerIds.includes(player.id))
  const ranked = [...state.players].sort((a, b) => b.score - a.score)
  const isLastRound = round.config.roundNumber >= round.config.totalRounds

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-lg flex-col px-4 py-6">
      <header className="text-center">
        <p className="text-xs font-black uppercase tracking-[0.25em] text-amber-400">
          Ronda completada
        </p>
        <h1 className="mt-2 text-3xl font-black text-white">Resultados</h1>
      </header>

      <section className="mt-6 rounded-3xl border border-amber-500/30 bg-amber-500/10 p-5 text-center">
        <Crown className="mx-auto h-10 w-10 text-amber-400" />
        <p className="mt-2 text-sm font-bold text-amber-300">
          {winners.length > 1 ? 'Ganadores' : 'Ganador'}
        </p>
        <h2 className="mt-1 text-2xl font-black text-white">
          {winners.length > 0 ? winners.map((winner) => winner.name).join(' y ') : 'Empate sin votos'}
        </h2>
        {winners.length > 0 && (
          <p className="mt-2 text-sm text-slate-300">+{round.config.pointsForWin} puntos</p>
        )}
      </section>

      <section className="mt-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-black uppercase tracking-widest text-slate-400">
          <Trophy className="h-4 w-4" /> Marcador
        </h3>
        <div className="space-y-2">
          {ranked.map((player, index) => (
            <div
              key={player.id}
              className="flex min-h-14 items-center rounded-2xl border border-slate-800 bg-slate-900 px-4"
            >
              <span className="w-8 font-black text-slate-500">#{index + 1}</span>
              <span className="flex-1 font-bold text-white">{player.name}</span>
              <span className="text-lg font-black text-indigo-300">{player.score} pts</span>
            </div>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={() => dispatch({ type: 'ADVANCE_PHASE' })}
        className="mt-auto flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-500 px-5 text-lg font-black text-white active:scale-[0.99]"
      >
        {isLastRound ? 'Ver podio final' : 'Siguiente ronda'}
        <ArrowRight className="h-5 w-5" />
      </button>
    </main>
  )
}
