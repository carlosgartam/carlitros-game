import { useState } from 'react'
import type { Dispatch } from 'react'
import { ArrowRight, Check, LockKeyhole, Send, Vote } from 'lucide-react'
import type { GameAction, GameState, Player } from '../types/game'

interface PlayingScreenProps {
  state: GameState
  dispatch: Dispatch<GameAction>
}

const COLOR_BADGES = {
  indigo: 'bg-indigo-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-400',
  rose: 'bg-rose-500',
} as const

export function PlayingScreen({ state, dispatch }: PlayingScreenProps) {
  const round = state.round
  const [answer, setAnswer] = useState('')
  const submittedCount = round ? Object.keys(round.submissions).length : 0
  const allSubmitted = submittedCount === state.players.length
  const currentVoter = state.players.find((player) => !round?.votedBy.includes(player.id))
  const allVoted = round?.votedBy.length === state.players.length

  if (!round) return null

  if (!allSubmitted) {
    const activePlayer = state.players[state.activePlayerIndex]

    const submitAnswer = () => {
      if (!answer.trim() || round.submissions[activePlayer.id]) return
      dispatch({
        type: 'SUBMIT_ANSWER',
        playerId: activePlayer.id,
        value: answer,
      })
      setAnswer('')
    }

    return (
      <main className="mx-auto flex min-h-svh w-full max-w-lg flex-col px-4 py-6">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400">
              Respuestas
            </p>
            <h1 className="mt-1 text-2xl font-black text-white">{activePlayer.name}</h1>
          </div>
          <div className="rounded-full border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-bold text-slate-300">
            {submittedCount}/{state.players.length}
          </div>
        </header>

        <section className="mt-6">
          <div className={`h-2 overflow-hidden rounded-full ${COLOR_BADGES[activePlayer.color]} bg-opacity-30`}>
            <div
              className={`h-full ${COLOR_BADGES[activePlayer.color]}`}
              style={{ width: `${((submittedCount + 1) / state.players.length) * 100}%` }}
            />
          </div>
          <div className="mt-5 rounded-3xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm font-bold uppercase tracking-widest text-slate-400">
              Tu consigna
            </p>
            <p className="mt-3 text-xl font-bold leading-relaxed text-white">{round.config.prompt}</p>
          </div>
        </section>

        <section className="mt-5">
          <label htmlFor="answer" className="mb-2 block text-sm font-bold text-slate-300">
            Tu respuesta secreta
          </label>
          <textarea
            id="answer"
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            maxLength={120}
            rows={4}
            placeholder="Escribe aquí..."
            className="w-full resize-none rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-lg font-semibold text-white outline-none focus:border-indigo-400"
          />
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1"><LockKeyhole className="h-3 w-3" /> Se oculta al enviar</span>
            <span>{answer.length}/120</span>
          </div>
        </section>

        <button
          type="button"
          onClick={submitAnswer}
          disabled={!answer.trim()}
          className="mt-auto flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-500 px-5 text-lg font-black text-white active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
        >
          <Send className="h-5 w-5" />
          Bloquear respuesta
        </button>
      </main>
    )
  }

  if (allVoted) {
    return (
      <main className="mx-auto flex min-h-svh w-full max-w-lg flex-col px-4 py-6">
        <section className="flex flex-1 flex-col items-center justify-center text-center">
          <div className="grid h-20 w-20 place-items-center rounded-full bg-emerald-500 text-slate-950">
            <Check className="h-10 w-10" strokeWidth={3} />
          </div>
          <h1 className="mt-5 text-3xl font-black text-white">¡Todos han votado!</h1>
          <p className="mt-2 max-w-sm text-slate-400">
            Ya podemos descubrir qué jugador recibió más votos.
          </p>
        </section>
        <button
          type="button"
          onClick={() => dispatch({ type: 'ADVANCE_PHASE' })}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-indigo-500 px-5 text-lg font-black text-white active:scale-[0.99]"
        >
          Ver resultados
          <ArrowRight className="h-5 w-5" />
        </button>
      </main>
    )
  }

  const voter: Player | undefined = currentVoter
  if (!voter) return null

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-lg flex-col px-4 py-6">
      <header>
        <p className="text-xs font-black uppercase tracking-[0.2em] text-rose-400">
          Turno de votación
        </p>
        <h1 className="mt-1 text-2xl font-black text-white">
          {voter.name}, elige una respuesta
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          No puedes votar tu propia respuesta.
        </p>
      </header>

      <section className="mt-5 space-y-3">
        {state.players.map((player) => {
          const submission = round.submissions[player.id]
          if (!submission) return null
          const isOwn = player.id === voter.id

          return (
            <button
              key={player.id}
              type="button"
              disabled={isOwn}
              onClick={() =>
                dispatch({
                  type: 'CAST_VOTE',
                  voterId: voter.id,
                  targetPlayerId: player.id,
                })
              }
              className="flex min-h-20 w-full items-center gap-3 rounded-2xl border border-slate-700 bg-slate-900 p-4 text-left text-white active:scale-[0.99] disabled:cursor-not-allowed disabled:border-slate-800 disabled:bg-slate-950 disabled:text-slate-600"
            >
              <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${COLOR_BADGES[player.color]}`}>
                <Vote className="h-5 w-5 text-slate-950" />
              </div>
              <p className="flex-1 font-bold leading-snug">{submission.value}</p>
              {isOwn && <span className="text-xs font-bold">Tuya</span>}
            </button>
          )
        })}
      </section>

      <div className="mt-auto pt-5 text-center text-xs font-bold text-slate-500">
        Votos registrados: {round.votedBy.length}/{state.players.length}
      </div>
    </main>
  )
}
