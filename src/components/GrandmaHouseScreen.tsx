import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, DoorOpen, MessageCircle } from 'lucide-react'
import { DIALOGUES } from '../data/locations'
import type { CharacterDefinition, WorldPosition } from '../types/world'
import { DialogueBox } from './DialogueBox'

interface GrandmaHouseScreenProps {
  character: CharacterDefinition
  onExit: () => void
  onGreet: () => void
}

type Room = 'hall' | 'kitchen' | 'yard'
type Direction = WorldPosition['direction']

const ROOM_WIDTH = 800
const ROOM_HEIGHT = 600

export function GrandmaHouseScreen({
  character,
  onExit,
  onGreet,
}: GrandmaHouseScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const keysRef = useRef(new Set<string>())
  const roomRef = useRef<Room>('hall')
  const nearActionRef = useRef<'kitchen' | 'yard' | 'uela' | 'exit' | null>(null)
  const dialogueOpenRef = useRef(false)
  const onExitRef = useRef(onExit)
  const onGreetRef = useRef(onGreet)
  const positionRef = useRef<WorldPosition>({
    x: 400,
    y: 430,
    direction: 'up',
  })
  const [room, setRoom] = useState<Room>('hall')
  const [dialogueOpen, setDialogueOpen] = useState(false)
  const [nearAction, setNearAction] = useState<
    'kitchen' | 'yard' | 'uela' | 'exit' | null
  >(null)
  useEffect(() => {
    dialogueOpenRef.current = dialogueOpen
  }, [dialogueOpen])

  useEffect(() => {
    onExitRef.current = onExit
  }, [onExit])

  useEffect(() => {
    onGreetRef.current = onGreet
  }, [onGreet])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    const portraitImage = new Image()
    portraitImage.src = character.portraitUrl
    let frameId = 0
    let dogPhase = 0

    const setDirection = (direction: Direction) => {
      positionRef.current = { ...positionRef.current, direction }
    }

    const moveToRoom = (nextRoom: Room) => {
      roomRef.current = nextRoom
      setRoom(nextRoom)
      positionRef.current =
        nextRoom === 'kitchen'
          ? { x: 400, y: 470, direction: 'up' }
          : nextRoom === 'yard'
            ? { x: 400, y: 510, direction: 'up' }
            : { x: 400, y: 470, direction: 'up' }
    }

    const isBlocked = (x: number, y: number) => {
      if (x < 22 || x > ROOM_WIDTH - 22 || y < 55 || y > ROOM_HEIGHT - 22) {
        return true
      }

      if (roomRef.current === 'kitchen') {
        if (x > 230 && x < 570 && y > 90 && y < 196) return true
        if (x > 610 && x < 780 && y > 230 && y < 390) return true
      }
      if (roomRef.current === 'yard') {
        if (y < 255 && x < 180) return true
        if (y < 255 && x > 620) return true
      }
      return false
    }

    const drawHall = () => {
      context.fillStyle = '#ecd09c'
      context.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT)
      context.strokeStyle = '#26344f'
      context.lineWidth = 6
      context.strokeRect(18, 55, 764, 527)

      context.fillStyle = '#b87a52'
      context.fillRect(18, 500, 764, 82)
      context.strokeRect(18, 500, 764, 82)
      context.fillStyle = '#d0a16d'
      for (let x = 40; x < 760; x += 84) {
        context.fillRect(x, 500, 38, 82)
        context.strokeRect(x, 500, 38, 82)
      }

      context.fillStyle = '#f7edcf'
      context.fillRect(0, 55, ROOM_WIDTH, 80)
      context.strokeRect(18, 55, 764, 80)

      context.fillStyle = '#86afc2'
      context.fillRect(72, 135, 120, 150)
      context.strokeRect(72, 135, 120, 150)
      context.beginPath()
      context.moveTo(132, 135)
      context.lineTo(132, 285)
      context.moveTo(72, 210)
      context.lineTo(192, 210)
      context.stroke()

      context.fillStyle = '#a56b4c'
      context.fillRect(612, 250, 108, 250)
      context.strokeRect(612, 250, 108, 250)
      context.fillStyle = '#d9b676'
      context.beginPath()
      context.arc(697, 375, 5, 0, Math.PI * 2)
      context.fill()

      context.fillStyle = '#fff7e8'
      context.fillRect(338, 250, 124, 250)
      context.strokeStyle = '#26344f'
      context.strokeRect(338, 250, 124, 250)
      context.fillStyle = '#26344f'
      context.font = '800 18px system-ui'
      context.textAlign = 'center'
      context.fillText('CUINA', 400, 278)
      context.beginPath()
      context.moveTo(400, 250)
      context.lineTo(400, 500)
      context.stroke()
    }

    const drawKitchen = () => {
      context.fillStyle = '#f3d9ab'
      context.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT)
      context.strokeStyle = '#26344f'
      context.lineWidth = 6
      context.strokeRect(18, 55, 764, 527)

      context.fillStyle = '#c27b51'
      context.fillRect(18, 55, 764, 64)
      context.strokeRect(18, 55, 764, 64)

      context.fillStyle = '#9db5b0'
      context.fillRect(230, 120, 340, 76)
      context.strokeRect(230, 120, 340, 76)

      context.fillStyle = '#eef1df'
      context.fillRect(258, 82, 284, 38)
      context.strokeRect(258, 82, 284, 38)

      context.fillStyle = '#6f4938'
      context.fillRect(355, 196, 90, 86)
      context.strokeRect(355, 196, 90, 86)
      context.fillStyle = '#4e3b31'
      context.beginPath()
      context.ellipse(400, 196, 58, 18, 0, 0, Math.PI * 2)
      context.fill()
      context.stroke()
      context.fillStyle = '#f5a623'
      context.beginPath()
      context.ellipse(400, 204, 42, 10, 0, 0, Math.PI * 2)
      context.fill()

      context.save()
      context.lineWidth = 5
      context.strokeStyle = 'rgba(255,255,255,0.9)'
      for (let i = 0; i < 3; i += 1) {
        context.beginPath()
        context.moveTo(380 + i * 20, 176)
        context.bezierCurveTo(
          365 + i * 22,
          150,
          420 + i * 12,
          130,
          390 + i * 18,
          100,
        )
        context.stroke()
      }
      context.restore()

      context.fillStyle = '#b85f45'
      context.fillRect(610, 240, 170, 150)
      context.strokeRect(610, 240, 170, 150)
      context.fillStyle = '#26344f'
      context.fillRect(666, 260, 58, 58)
      context.strokeRect(666, 260, 58, 58)

      context.fillStyle = '#26344f'
      context.font = '800 18px system-ui'
      context.textAlign = 'center'
      context.fillText('CORRAL', 695, 530)
      context.fillStyle = '#fff7df'
      context.fillRect(650, 480, 90, 102)
      context.strokeRect(650, 480, 90, 102)

      context.fillStyle = '#26344f'
      context.fillText('Puchero', 400, 350)

      const uelaX = 400
      const uelaY = 300
      context.fillStyle = 'rgba(31,41,55,0.2)'
      context.beginPath()
      context.ellipse(uelaX, uelaY + 55, 32, 10, 0, 0, Math.PI * 2)
      context.fill()
      context.fillStyle = '#6b4b37'
      context.beginPath()
      context.roundRect(uelaX - 32, uelaY - 28, 64, 82, 18)
      context.fill()
      context.stroke()
      context.fillStyle = '#f2c69d'
      context.beginPath()
      context.arc(uelaX, uelaY - 46, 30, 0, Math.PI * 2)
      context.fill()
      context.stroke()
      context.fillStyle = '#ece6dc'
      context.beginPath()
      context.arc(uelaX, uelaY - 58, 28, Math.PI, Math.PI * 2)
      context.fill()
    }

    const drawYard = () => {
      context.fillStyle = '#91bc74'
      context.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT)
      context.strokeStyle = '#26344f'
      context.lineWidth = 6
      context.strokeRect(18, 55, 764, 527)

      context.fillStyle = '#9a6847'
      context.fillRect(18, 55, 764, 32)
      context.strokeRect(18, 55, 764, 32)

      context.fillStyle = '#d9bd82'
      context.fillRect(315, 87, 170, 495)
      context.strokeRect(315, 87, 170, 495)

      context.fillStyle = '#6f9f58'
      for (let x = 40; x < 300; x += 45) {
        context.beginPath()
        context.moveTo(x, 220)
        context.lineTo(x - 14, 260)
        context.lineTo(x + 14, 260)
        context.closePath()
        context.fill()
        context.stroke()
      }
      for (let x = 500; x < 760; x += 45) {
        context.beginPath()
        context.moveTo(x, 220)
        context.lineTo(x - 14, 260)
        context.lineTo(x + 14, 260)
        context.closePath()
        context.fill()
        context.stroke()
      }

      context.fillStyle = '#f4f0d1'
      context.fillRect(650, 520, 90, 62)
      context.strokeRect(650, 520, 90, 62)
      context.fillStyle = '#26344f'
      context.font = '800 16px system-ui'
      context.textAlign = 'center'
      context.fillText('CUINA', 695, 548)

      dogPhase += 0.012
      const dogX = 520 + Math.sin(dogPhase) * 210
      const dogY = 420 + Math.cos(dogPhase * 0.7) * 55
      context.fillStyle = 'rgba(31,41,55,0.2)'
      context.beginPath()
      context.ellipse(dogX, dogY + 28, 36, 9, 0, 0, Math.PI * 2)
      context.fill()
      context.fillStyle = '#d9a441'
      context.beginPath()
      context.roundRect(dogX - 36, dogY - 18, 72, 46, 18)
      context.fill()
      context.stroke()
      context.beginPath()
      context.arc(dogX + 38, dogY - 12, 24, 0, Math.PI * 2)
      context.fill()
      context.stroke()
      context.fillStyle = '#4a3827'
      context.beginPath()
      context.arc(dogX + 56, dogY - 12, 8, 0, Math.PI * 2)
      context.fill()
      context.fillStyle = '#26344f'
      context.font = '800 14px system-ui'
      context.fillText('Nina', dogX, dogY - 48)
    }

    const drawPlayer = () => {
      const player = positionRef.current
      context.save()
      context.translate(player.x, player.y)
      context.fillStyle = 'rgba(31,41,55,0.22)'
      context.beginPath()
      context.ellipse(0, 16, 18, 7, 0, 0, Math.PI * 2)
      context.fill()
      context.fillStyle = character.primaryColor
      context.beginPath()
      context.roundRect(-14, -12, 28, 32, 8)
      context.fill()
      context.strokeStyle = '#26344f'
      context.lineWidth = 3
      context.stroke()

      if (portraitImage.complete) {
        context.save()
        context.beginPath()
        context.arc(0, -23, 17, 0, Math.PI * 2)
        context.clip()
        context.drawImage(portraitImage, -17, -40, 34, 34)
        context.restore()
      } else {
        context.fillStyle = '#f4c79a'
        context.beginPath()
        context.arc(0, -22, 15, 0, Math.PI * 2)
        context.fill()
      }
      context.restore()
    }

    const update = () => {
      let dx = 0
      let dy = 0
      const keys = keysRef.current
      if (keys.has('w') || keys.has('arrowup')) dy -= 1
      if (keys.has('s') || keys.has('arrowdown')) dy += 1
      if (keys.has('a') || keys.has('arrowleft')) dx -= 1
      if (keys.has('d') || keys.has('arrowright')) dx += 1
      if (dx !== 0 && dy !== 0) {
        dx *= 0.707
        dy *= 0.707
      }
      if (dx !== 0 || dy !== 0) {
        if (dy < 0) setDirection('up')
        else if (dy > 0) setDirection('down')
        else if (dx < 0) setDirection('left')
        else if (dx > 0) setDirection('right')
        const nextX = positionRef.current.x + dx * 1.2
        const nextY = positionRef.current.y + dy * 1.2
        if (!isBlocked(nextX, positionRef.current.y)) {
          positionRef.current = { ...positionRef.current, x: nextX }
        }
        if (!isBlocked(positionRef.current.x, nextY)) {
          positionRef.current = { ...positionRef.current, y: nextY }
        }
      }

      let action: 'kitchen' | 'yard' | 'uela' | 'exit' | null = null
      if (roomRef.current === 'hall') {
        if (positionRef.current.y < 230 && positionRef.current.x > 340 && positionRef.current.x < 460) {
          action = 'kitchen'
        }
        if (positionRef.current.y > 520) action = 'exit'
      }
      if (roomRef.current === 'kitchen') {
        if (positionRef.current.x > 620 && positionRef.current.y > 420) action = 'yard'
        if (Math.hypot(positionRef.current.x - 400, positionRef.current.y - 300) < 75) action = 'uela'
      }
      if (roomRef.current === 'yard') {
        if (positionRef.current.x > 630 && positionRef.current.y > 460) action = 'kitchen'
      }
      nearActionRef.current = action
      setNearAction((current) => current === action ? current : action)
    }

    const draw = () => {
      update()
      context.clearRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT)
      if (roomRef.current === 'hall') drawHall()
      if (roomRef.current === 'kitchen') drawKitchen()
      if (roomRef.current === 'yard') drawYard()
      drawPlayer()
      frameId = requestAnimationFrame(draw)
    }
    frameId = requestAnimationFrame(draw)

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'e'].includes(key)) {
        event.preventDefault()
        if (key !== 'e') keysRef.current.add(key)
        if (key === 'e' && !dialogueOpenRef.current) {
          const action = nearActionRef.current
          if (action === 'kitchen') moveToRoom('kitchen')
          if (action === 'yard') moveToRoom('yard')
          if (action === 'uela') {
            setDialogueOpen(true)
            onGreetRef.current()
          }
          if (action === 'exit') onExitRef.current()
        }
      }
    }
    const handleKeyUp = (event: KeyboardEvent) => {
      keysRef.current.delete(event.key.toLowerCase())
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [character])

  const interact = () => {
    if (nearAction === 'kitchen') {
      positionRef.current = { x: 400, y: 470, direction: 'up' }
      roomRef.current = 'kitchen'
      setRoom('kitchen')
    } else if (nearAction === 'yard') {
      positionRef.current = { x: 400, y: 510, direction: 'up' }
      roomRef.current = 'yard'
      setRoom('yard')
    } else if (nearAction === 'exit') {
      onExit()
    } else if (nearAction === 'uela') {
      setDialogueOpen(true)
      onGreet()
    }
  }

  const setTouchDirection = (direction: Direction, active: boolean) => {
    const keyMap: Record<Direction, string> = {
      up: 'w',
      down: 's',
      left: 'a',
      right: 'd',
    }
    if (active) keysRef.current.add(keyMap[direction])
    else keysRef.current.delete(keyMap[direction])
  }

  const pulseTouchDirection = (direction: Direction) => {
    setTouchDirection(direction, true)
    window.setTimeout(() => setTouchDirection(direction, false), 80)
  }

  const directionButton = (direction: Direction, label: string) => (
    <button
      type="button"
      aria-label={`Mover ${label}`}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        setTouchDirection(direction, true)
      }}
      onPointerUp={() => setTouchDirection(direction, false)}
      onPointerCancel={() => setTouchDirection(direction, false)}
      onClick={() => pulseTouchDirection(direction)}
      onContextMenu={(event) => event.preventDefault()}
      className="grid h-12 w-12 touch-none place-items-center rounded-2xl border border-amber-900/20 bg-[#fffaf0]/95 text-xl font-black text-amber-950 shadow-md active:bg-amber-100"
    >
      {direction === 'up' ? '▲' : direction === 'down' ? '▼' : direction === 'left' ? '◀' : '▶'}
    </button>
  )

  const actionLabel =
    nearAction === 'kitchen'
      ? 'Entrar a la cocina'
      : nearAction === 'yard'
        ? 'Salir al corral'
        : nearAction === 'uela'
          ? 'Hablar'
          : nearAction === 'exit'
            ? 'Salir al pueblo'
            : null

  return (
    <main className="relative h-svh overflow-hidden bg-[#ecd09c]">
      <header className="absolute left-3 right-3 top-3 z-20 flex items-center justify-between">
        <div className="rounded-2xl border border-amber-900/10 bg-[#fffaf0]/95 px-4 py-2 shadow-lg">
          <p className="text-[10px] font-black uppercase tracking-widest text-amber-700">
            Casa de la Uela
          </p>
          <strong className="text-sm text-amber-950">
            {room === 'hall' ? 'Pasillo' : room === 'kitchen' ? 'Cuina' : 'Corral'}
          </strong>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="flex min-h-11 items-center gap-2 rounded-2xl border border-amber-900/10 bg-[#fffaf0]/95 px-3 font-black text-amber-950 shadow-lg active:scale-[0.98]"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="hidden sm:inline">Salir al pueblo</span>
        </button>
      </header>

      <div className="absolute inset-0 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={ROOM_WIDTH}
          height={ROOM_HEIGHT}
          className="block aspect-[4/3] max-h-full w-full max-w-[133.333svh]"
          aria-label={`Interior de la casa: ${room}`}
        />
      </div>

      {actionLabel && !dialogueOpen && (
        <button
          type="button"
          onClick={interact}
          className="absolute bottom-28 left-1/2 z-20 flex min-h-12 -translate-x-1/2 items-center gap-2 rounded-2xl border-2 border-amber-100 bg-amber-500 px-5 font-black text-amber-950 shadow-xl active:scale-[0.98]"
        >
          {nearAction === 'uela' ? <MessageCircle className="h-5 w-5" /> : <DoorOpen className="h-5 w-5" />}
          {actionLabel} · E
        </button>
      )}

      <div className="absolute bottom-3 left-3 z-20 grid grid-cols-3 gap-1">
        <span />
        {directionButton('up', 'arriba')}
        <span />
        {directionButton('left', 'izquierda')}
        {directionButton('down', 'abajo')}
        {directionButton('right', 'derecha')}
      </div>

      {dialogueOpen && (
        <DialogueBox
          lines={DIALOGUES['uela-chelo-puchero']}
          onClose={() => setDialogueOpen(false)}
        />
      )}
    </main>
  )
}
