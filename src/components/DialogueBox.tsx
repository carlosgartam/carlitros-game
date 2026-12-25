import { useEffect, useRef, useState } from 'react'
import { ChevronRight, Volume2 } from 'lucide-react'
import type { DialogueLine } from '../types/world'

interface DialogueBoxProps {
  lines: DialogueLine[]
  onClose: () => void
}

export function DialogueBox({ lines, onClose }: DialogueBoxProps) {
  const [lineIndex, setLineIndex] = useState(0)
  const [visibleText, setVisibleText] = useState('')
  const audioContextRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    const line = lines[lineIndex]
    let characterIndex = 0

    const timer = window.setInterval(() => {
      characterIndex += 1
      setVisibleText(line.text.slice(0, characterIndex))

      if (characterIndex % 4 === 0) {
        try {
          const context = audioContextRef.current ??
            new AudioContext()
          audioContextRef.current = context
          const oscillator = context.createOscillator()
          const gain = context.createGain()
          oscillator.frequency.value = 160 + (characterIndex % 5) * 18
          gain.gain.value = 0.018
          oscillator.connect(gain)
          gain.connect(context.destination)
          oscillator.start()
          oscillator.stop(context.currentTime + 0.025)
        } catch {
          // Audio is optional when the browser blocks Web Audio.
        }
      }

      if (characterIndex >= line.text.length) {
        window.clearInterval(timer)
      }
    }, 34)

    return () => window.clearInterval(timer)
  }, [lineIndex, lines])

  const advance = () => {
    const line = lines[lineIndex]
    if (visibleText.length < line.text.length) {
      setVisibleText(line.text)
      return
    }

    if (lineIndex < lines.length - 1) {
      setVisibleText('')
      setLineIndex((current) => current + 1)
    } else {
      onClose()
    }
  }

  const currentLine = lines[lineIndex]

  return (
    <section
      className="fixed bottom-4 left-1/2 z-30 w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 rounded-3xl border-4 border-amber-100 bg-[#fffaf0] p-4 text-slate-800 shadow-[0_12px_40px_rgba(67,56,45,0.35)]"
      aria-live="polite"
      aria-label={`Diálogo con ${currentLine.speaker}`}
    >
      <div className="flex items-start gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-amber-200 bg-amber-400 text-lg font-black text-amber-950">
          UC
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2">
            <strong className="font-black text-amber-800">{currentLine.speaker}</strong>
            <Volume2 className="h-4 w-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="min-h-16 text-base font-semibold leading-relaxed sm:text-lg">
            {visibleText}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={advance}
        className="ml-auto mt-2 flex min-h-11 items-center gap-1 rounded-xl bg-amber-500 px-4 font-black text-amber-950 active:scale-[0.98]"
      >
        {visibleText.length < currentLine.text.length
          ? 'Completar'
          : lineIndex < lines.length - 1
            ? 'Siguiente'
            : 'Cerrar'}
        <ChevronRight className="h-5 w-5" />
      </button>
    </section>
  )
}
