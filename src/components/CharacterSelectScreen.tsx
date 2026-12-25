import { ArrowRight } from 'lucide-react'
import { CHARACTERS } from '../data/locations'
import type { CharacterId } from '../types/world'

interface CharacterSelectScreenProps {
  selectedId: CharacterId | null
  onSelect: (id: CharacterId) => void
  onContinue: () => void
  canChange: boolean
}

export function CharacterSelectScreen({
  selectedId,
  onSelect,
  onContinue,
  canChange,
}: CharacterSelectScreenProps) {
  const selected = CHARACTERS.find((character) => character.id === selectedId)

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-lg flex-col px-4 py-5 sm:px-6 sm:py-8">
      <header className="mb-7 text-center">
        <p className="text-xs font-black uppercase tracking-[0.28em] text-emerald-700">
          Benvinguts a Riole
        </p>
        <h1 className="mt-2 text-3xl font-black text-emerald-950 sm:text-4xl">
          Elige tu Jugador
        </h1>
      </header>

      <section
        className="space-y-3"
        aria-label="Personajes disponibles"
      >
        {CHARACTERS.map((character) => {
          const isSelected = character.id === selectedId
          return (
            <button
              key={character.id}
              type="button"
              onClick={() => onSelect(character.id)}
              aria-pressed={isSelected}
              className={`flex min-h-14 w-full items-center rounded-2xl border-2 px-5 text-left text-lg font-black active:scale-[0.99] ${
                isSelected
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-950 shadow-md shadow-emerald-900/10'
                  : 'border-emerald-900/10 bg-white/80 text-emerald-950'
              }`}
            >
              {character.name}
            </button>
          )
        })}
      </section>

      <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={onContinue}
          disabled={!selected}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 text-lg font-black text-white shadow-lg shadow-emerald-900/20 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
        >
          {canChange ? 'Volver al pueblo' : 'Entrar al pueblo'}
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </main>
  )
}
