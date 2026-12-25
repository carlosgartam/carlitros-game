import { useEffect, useState } from 'react'
import { Clock3, Play, ScrollText } from 'lucide-react'
import type { Dispatch } from 'react'
import type { GameAction, GameState } from '../types/game'

interface RoundIntroScreenProps {
  state: GameState
  dispatch: Dispatch<GameAction>
}

export function RoundIntroScreen({ state, dispatch }: RoundIntroScreenProps) {
  const round = state.round
  const timeLimit = round?.config.timeLimitSec ?? 60
  const [secondsLeft, setSecondsLeft] = useState(timeLimit)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => (current > 0 ? current - 1 : 0))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [timeLimit, round?.config.roundNumber])

  if (!round) return null

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-lg flex-col px-4 py-6">
      <header className="mb-8 text-center">
        <p className="text-sm font-black uppercase tracking-[0.25em] text-indigo-400">
          Ronda {round.config.roundNumber} de {round.config.totalRounds}
        </p>
        <h1 className="mt-2 text-3xl font-black text-white">{round.config.title}</h1>
      </header>

      <section className="flex flex-1 flex-col justify-center">
        <div className="rounded-3xl border border-indigo-500/30 bg-slate-900 p-5 text-center shadow-2xl shadow-indigo-950/20">
          <ScrollText className="mx-auto mb-4 h-8 w-8 text-indigo-400" />
          <p className="text-xl font-bold leading-relaxed text-white">{round.config.prompt}</p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-center">
            <Clock3 className="mx-auto mb-1 h-5 w-5 text-amber-400" />
            <strong className="block text-2xl font-black text-white">{secondsLeft}s</strong>
            <span className="text-xs text-slate-400">Tiempo límite</span>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-center">
            <strong className="block text-2xl font-black text-white">{round.config.pointsForWin}</strong>
            <span className="text-xs text-slate-400">Puntos por victoria</span>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-slate-800 p-4 text-sm leading-relaxed text-slate-300">
          <strong className="text-white">Reglas:</strong> pasad el móvil de jugador en jugador.
          Nadie podrá ver ni cambiar una respuesta después de enviarla.
        </div>
      </section>

      <button
        type="button"
        onClick={() => dispatch({ type: 'ADVANCE_PHASE' })}
        className="mt-6 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-500 px-5 text-lg font-black text-white active:scale-[0.99]"
      >
        <Play className="h-5 w-5" fill="currentColor" />
        Empezar ronda
      </button>
    </main>
  )
}
