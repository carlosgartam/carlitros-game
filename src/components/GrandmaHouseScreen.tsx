import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, DoorOpen, Trash2 } from 'lucide-react'
import {
  NPCS,
  NPC_PHRASES,
  UELA_CHELO_SPRITE,
} from '../data/locations'
import {
  DEBUG_HITBOXES,
  NINA_SPAWN,
  SPAWN,
  TRIGGER_EXIT,
  UELA_CHELO_STATIONS,
  WALKABLE_AREAS,
  WALLS,
  YARD_POOP_CORNERS,
  YARD_WALKABLE_AREA,
  type Hitbox,
} from '../data/casaUelaLayout'
import type { CharacterDefinition, WorldPosition } from '../types/world'
import { drawCharacter } from '../utils/drawCharacter'
import { drawSpeechBubble } from '../utils/drawSpeechBubble'
import { nextNpcPhrase } from '../utils/npcSpeech'

interface GrandmaHouseScreenProps {
  character: CharacterDefinition
  onExit: () => void
  onGreet: () => void
}

type Room = 'hall' | 'kitchen' | 'yard'
type Direction = WorldPosition['direction']
type UelaStationId = (typeof UELA_CHELO_STATIONS)[number]['id']
type Action =
  | { type: 'npc'; npcId: string }
  | { type: 'exit' }
  | { type: 'poop'; id: number }
  | null
type NinaPose = 'WALK_RANDOM' | 'IDLE' | 'SLEEP' | 'GO_TO_CORNER' | 'POOP'

interface WorldPoint {
  x: number
  y: number
}

interface NinaRuntime extends WorldPoint {
  pose: NinaPose
  timeLeft: number
  poopTimer: number
  walkPhase: number
  flipX: boolean
  path: WorldPoint[]
}

interface UelaRuntime extends WorldPoint {
  stationId: UelaStationId
  targetStationId: UelaStationId | null
  timeLeft: number
  walkPhase: number
  path: WorldPoint[]
}

interface Poop extends WorldPoint {
  id: number
}

interface SpeechBubbleRuntime {
  text: string
  timeLeft: number
}

function sameAction(first: Action, second: Action) {
  if (first === null || second === null) return first === second
  if (first.type !== second.type) return false
  if (first.type === 'poop' && second.type === 'poop') {
    return first.id === second.id
  }
  if (first.type === 'npc' && second.type === 'npc') {
    return first.npcId === second.npcId
  }
  return true
}

const MAP_URL = '/assets/casa-uela-mapa.png'
const NINA_SPRITESHEET_URL = '/assets/nina-spritesheet.png'
const MAP_SCALE = 1.25
const PLAYER_RADIUS_RATIO = 0.018
const PLAYER_SPEED_PER_SECOND = 0.24
const HOUSE_CHARACTER_SCALE = 0.85
const UELA_SPEED_PER_SECOND = 0.12
const UELA_MOVE_INTERVAL_SECONDS = 20
const UELA_INTERACTION_RADIUS_RATIO = 0.075
const NINA_SPEED_PER_SECOND = 0.055
const NINA_RADIUS_RATIO = 0.024
const NINA_SPRITE_SIZE_RATIO = 0.055
const MAX_POOPS = 4

function isPointInPolygon(x: number, y: number, polygon: Hitbox) {
  let inside = false

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const current = polygon[i]
    const previous = polygon[j]
    const crosses =
      current.y > y !== previous.y > y &&
      x <
        ((previous.x - current.x) * (y - current.y)) /
          (previous.y - current.y) +
          current.x
    if (crosses) inside = !inside
  }

  return inside
}

function isInsideHitbox(x: number, y: number, hitbox: Hitbox) {
  return isPointInPolygon(x, y, hitbox)
}

export function GrandmaHouseScreen({
  character,
  onExit,
  onGreet,
}: GrandmaHouseScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const keysRef = useRef(new Set<string>())
  const positionRef = useRef<WorldPosition>({ x: 0, y: 0, direction: 'up' })
  const uelaRef = useRef<UelaRuntime | null>(null)
  const ninaRef = useRef<NinaRuntime | null>(null)
  const poopsRef = useRef<Poop[]>([])
  const nearActionRef = useRef<Action>(null)
  const speechBubbleRef = useRef<SpeechBubbleRuntime | null>(null)
  const previousNpcPhrasesRef = useRef(new Map<string, string>())
  const interactRef = useRef<() => void>(() => {})
  const onExitRef = useRef(onExit)
  const onGreetRef = useRef(onGreet)
  const roomRef = useRef<Room>('hall')
  const [room, setRoom] = useState<Room>('hall')
  const [nearAction, setNearAction] = useState<Action>(null)
  const [assetError, setAssetError] = useState<string | null>(null)

  useEffect(() => {
    onExitRef.current = onExit
  }, [onExit])

  useEffect(() => {
    onGreetRef.current = onGreet
  }, [onGreet])

  useEffect(() => {
    interactRef.current = () => {
      const action = nearActionRef.current
      if (action?.type === 'npc') {
        const npc = NPCS.find((candidate) => candidate.id === action.npcId)
        if (!npc) {
          console.error(`No NPC data found for "${action.npcId}".`)
          return
        }

        const phrases = NPC_PHRASES[npc.phraseSetId]
        if (!phrases?.length) {
          console.error(`No speech phrases configured for "${npc.id}".`)
          return
        }

        const text = nextNpcPhrase(
          npc.id,
          phrases,
          previousNpcPhrasesRef.current,
        )
        speechBubbleRef.current = {
          text,
          timeLeft: Math.max(4, Math.min(8, text.length / 14)),
        }
        onGreetRef.current()
      } else if (action?.type === 'exit') {
        onExitRef.current()
      } else if (action?.type === 'poop') {
        poopsRef.current = poopsRef.current.filter(
          (poop) => poop.id !== action.id,
        )
        nearActionRef.current = null
        setNearAction(null)
      }
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      setAssetError('No se pudo crear el mapa de la casa.')
      return
    }
    const context = canvas.getContext('2d')
    if (!context) {
      setAssetError('Este navegador no permite dibujar el mapa de la casa.')
      return
    }

    const keys = keysRef.current
    const mapImage = new Image()
    const portraitImage = new Image()
    const cheloImage = new Image()
    const ninaImage = new Image()
    portraitImage.src = character.portraitUrl
    let frameId = 0
    let previousFrameTime = 0
    let viewportWidth = 1
    let viewportHeight = 1
    let pixelRatio = 1
    let cameraX = 0
    let cameraY = 0
    let cameraInitialized = false
    let mapReady = false
    let isMoving = false
    let wallBounds: Array<{ left: number; top: number; right: number; bottom: number }> = []
    let walkableAreas: Hitbox[] = []
    let wallHitboxes: Hitbox[] = []
    let yardArea: Hitbox = []
    let yardBounds = { left: 0, top: 0, right: 0, bottom: 0 }
    let triggerExit: Hitbox = []
    let nextPoopId = 0

    const toWorldHitbox = (hitbox: Hitbox, width: number, height: number): Hitbox =>
      hitbox.map((point) => ({ x: point.x * width, y: point.y * height }))
    const toWorldPoint = (point: WorldPoint, width: number, height: number) => ({
      x: point.x * width,
      y: point.y * height,
    })
    const randomBetween = (minimum: number, maximum: number) =>
      minimum + Math.random() * (maximum - minimum)

    const resizeCanvas = () => {
      const bounds = canvas.getBoundingClientRect()
      viewportWidth = Math.max(1, bounds.width)
      viewportHeight = Math.max(1, bounds.height)
      pixelRatio = window.devicePixelRatio || 1
      const backingWidth = Math.round(viewportWidth * pixelRatio)
      const backingHeight = Math.round(viewportHeight * pixelRatio)

      if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
        canvas.width = backingWidth
        canvas.height = backingHeight
      }
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
      cameraInitialized = false
    }

    const resizeObserver = new ResizeObserver(resizeCanvas)
    resizeObserver.observe(canvas)
    resizeCanvas()

    mapImage.onload = () => {
      const width = mapImage.naturalWidth
      const height = mapImage.naturalHeight
      positionRef.current = {
        x: SPAWN.x * width,
        y: SPAWN.y * height,
        direction: 'up',
      }
      const initialStation = UELA_CHELO_STATIONS.find(
        (station) => station.id === 'fogones',
      )
      if (!initialStation) {
        console.error('No Uela station is configured for the initial position.')
        setAssetError('No se encontró el puesto inicial de Uela Chelo.')
        return
      }
      uelaRef.current = {
        ...toWorldPoint(initialStation, width, height),
        stationId: initialStation.id,
        targetStationId: null,
        timeLeft: UELA_MOVE_INTERVAL_SECONDS,
        walkPhase: 0,
        path: [],
      }
      wallHitboxes = WALLS.map((hitbox) => toWorldHitbox(hitbox, width, height))
      walkableAreas = WALKABLE_AREAS.map((hitbox) =>
        toWorldHitbox(hitbox, width, height),
      )
      yardArea = toWorldHitbox(YARD_WALKABLE_AREA, width, height)
      yardBounds = {
        left: Math.min(...yardArea.map((point) => point.x)),
        top: Math.min(...yardArea.map((point) => point.y)),
        right: Math.max(...yardArea.map((point) => point.x)),
        bottom: Math.max(...yardArea.map((point) => point.y)),
      }
      wallBounds = wallHitboxes.map((hitbox) => ({
        left: Math.min(...hitbox.map((point) => point.x)),
        top: Math.min(...hitbox.map((point) => point.y)),
        right: Math.max(...hitbox.map((point) => point.x)),
        bottom: Math.max(...hitbox.map((point) => point.y)),
      }))
      triggerExit = toWorldHitbox(TRIGGER_EXIT, width, height)
      ninaRef.current = {
        x: NINA_SPAWN.x * width,
        y: NINA_SPAWN.y * height,
        pose: 'IDLE',
        timeLeft: randomBetween(10, 22),
        poopTimer: randomBetween(45, 90),
        walkPhase: 0,
        flipX: false,
        path: [],
      }
      poopsRef.current = []
      nextPoopId = 0
      mapReady = true
      setAssetError(null)
    }
    mapImage.onerror = () => {
      setAssetError(`No se pudo cargar el plano ${MAP_URL}.`)
    }
    cheloImage.onerror = () => {
      setAssetError('No se pudo cargar la foto de Uela Chelo.')
    }
    ninaImage.onerror = () => {
      setAssetError(`No se pudo cargar el spritesheet de Nina: ${NINA_SPRITESHEET_URL}.`)
    }
    mapImage.src = MAP_URL
    cheloImage.src = '/assets/foto-uela-chelo.png'
    ninaImage.src = NINA_SPRITESHEET_URL

    const isBlocked = (
      x: number,
      y: number,
      radius = mapImage.naturalWidth * PLAYER_RADIUS_RATIO,
      areas: Hitbox[] = walkableAreas,
    ) => {
      const samplePoints = [
        [x, y],
        [x - radius, y],
        [x + radius, y],
        [x, y - radius],
        [x, y + radius],
        [x - radius * 0.7, y - radius * 0.7],
        [x + radius * 0.7, y - radius * 0.7],
        [x - radius * 0.7, y + radius * 0.7],
        [x + radius * 0.7, y + radius * 0.7],
      ]

      if (
        samplePoints.some(
          ([sampleX, sampleY]) =>
            !areas.some((area) => isPointInPolygon(sampleX, sampleY, area)),
        )
      ) {
        return true
      }

      return wallBounds.some(
        ({ left, top, right, bottom }) =>
          x + radius > left &&
          x - radius < right &&
          y + radius > top &&
          y - radius < bottom,
      )
    }

    const getRoom = (y: number): Room => {
      const height = mapImage.naturalHeight
      if (y < height * 0.45) return 'yard'
      if (y < height * 0.68) return 'kitchen'
      return 'hall'
    }

    const ninaRadius = () => mapImage.naturalWidth * NINA_RADIUS_RATIO
    const randomYardPoint = (radius: number): WorldPoint | null => {
      for (let attempt = 0; attempt < 80; attempt += 1) {
        const point = {
          x: randomBetween(yardBounds.left + radius, yardBounds.right - radius),
          y: randomBetween(yardBounds.top + radius, yardBounds.bottom - radius),
        }
        if (!isBlocked(point.x, point.y, radius, [yardArea])) return point
      }
      return null
    }

    const pathIsClear = (
      start: WorldPoint,
      end: WorldPoint,
      radius: number,
      areas: Hitbox[] = [yardArea],
    ) => {
      const distance = Math.hypot(end.x - start.x, end.y - start.y)
      const steps = Math.max(1, Math.ceil(distance / (radius * 0.7)))
      for (let step = 1; step <= steps; step += 1) {
        const progress = step / steps
        const x = start.x + (end.x - start.x) * progress
        const y = start.y + (end.y - start.y) * progress
        if (isBlocked(x, y, radius, areas)) return false
      }
      return true
    }

    const findDogRoute = (
      start: WorldPoint,
      goal: WorldPoint,
      radius: number,
    ): WorldPoint[] | null => {
      if (isBlocked(goal.x, goal.y, radius, [yardArea])) return null
      if (pathIsClear(start, goal, radius)) return [goal]

      for (let attempt = 0; attempt < 80; attempt += 1) {
        const waypoint = randomYardPoint(radius)
        if (
          waypoint &&
          Math.hypot(waypoint.x - start.x, waypoint.y - start.y) > radius * 3 &&
          pathIsClear(start, waypoint, radius) &&
          pathIsClear(waypoint, goal, radius)
        ) {
          return [waypoint, goal]
        }
      }
      return null
    }

    const findUelaRoute = (
      start: WorldPoint,
      goal: WorldPoint,
    ): WorldPoint[] | null => {
      const width = mapImage.naturalWidth
      const height = mapImage.naturalHeight
      const radius = width * PLAYER_RADIUS_RATIO
      const leftStagingPoint = { x: width * 0.36, y: height * 0.575 }
      const rightStagingPoint = { x: width * 0.48, y: height * 0.575 }
      const startStagingPoint =
        start.x < width * 0.42 ? leftStagingPoint : rightStagingPoint
      const goalStagingPoint =
        goal.x < width * 0.42 ? leftStagingPoint : rightStagingPoint
      const route =
        startStagingPoint === goalStagingPoint
          ? [startStagingPoint, goal]
          : [startStagingPoint, goalStagingPoint, goal]
      let previousPoint = start

      for (const point of route) {
        if (
          Math.hypot(point.x - previousPoint.x, point.y - previousPoint.y) >
          radius * 0.4
        ) {
          if (!pathIsClear(previousPoint, point, radius, walkableAreas)) {
            return null
          }
          previousPoint = point
        }
      }

      return route
    }

    const moveUelaAlongPath = (
      uela: UelaRuntime,
      deltaSeconds: number,
    ) => {
      const target = uela.path[0]
      if (!target) return true

      const dx = target.x - uela.x
      const dy = target.y - uela.y
      const distance = Math.hypot(dx, dy)
      const radius = mapImage.naturalWidth * PLAYER_RADIUS_RATIO

      if (distance <= radius * 0.4) {
        uela.x = target.x
        uela.y = target.y
        uela.path.shift()
        return uela.path.length === 0
      }

      const deceleration = Math.min(1, distance / (radius * 4))
      const step =
        mapImage.naturalWidth *
        UELA_SPEED_PER_SECOND *
        deltaSeconds *
        deceleration
      const nextX = uela.x + (dx / distance) * step
      const nextY = uela.y + (dy / distance) * step
      if (isBlocked(nextX, nextY, radius, walkableAreas)) {
        console.error('Uela Chelo could not follow the configured kitchen route.')
        uela.path = []
        uela.targetStationId = null
        uela.timeLeft = UELA_MOVE_INTERVAL_SECONDS
        return false
      }

      uela.x = nextX
      uela.y = nextY
      uela.walkPhase += step * 0.28
      return false
    }

    const updateUela = (deltaSeconds: number) => {
      const uela = uelaRef.current
      if (!uela) return

      if (uela.path.length > 0 && moveUelaAlongPath(uela, deltaSeconds)) {
        if (uela.targetStationId) uela.stationId = uela.targetStationId
        uela.targetStationId = null
        uela.timeLeft = UELA_MOVE_INTERVAL_SECONDS
      }
      if (uela.path.length > 0) return

      uela.timeLeft -= deltaSeconds
      if (uela.timeLeft > 0) return

      const availableStations = UELA_CHELO_STATIONS.filter(
        (station) => station.id !== uela.stationId,
      )
      const targetStation =
        availableStations[Math.floor(Math.random() * availableStations.length)]
      const target = toWorldPoint(
        targetStation,
        mapImage.naturalWidth,
        mapImage.naturalHeight,
      )
      const route = findUelaRoute(uela, target)
      if (!route) {
        console.error(
          `No clear route found for Uela Chelo to "${targetStation.id}".`,
        )
        uela.timeLeft = UELA_MOVE_INTERVAL_SECONDS
        return
      }
      uela.targetStationId = targetStation.id
      uela.path = route
    }

    const startIdle = (nina: NinaRuntime) => {
      nina.pose = 'IDLE'
      nina.timeLeft = randomBetween(10, 22)
      nina.path = []
    }

    const chooseRandomWalkTarget = (nina: NinaRuntime) => {
      const radius = ninaRadius()
      for (let attempt = 0; attempt < 60; attempt += 1) {
        const target = randomYardPoint(radius)
        if (
          target &&
          Math.hypot(target.x - nina.x, target.y - nina.y) > radius * 4
        ) {
          const route = findDogRoute(nina, target, radius)
          if (route) {
            nina.path = route
            return true
          }
        }
      }
      return false
    }

    const startRandomWalk = (nina: NinaRuntime) => {
      if (!chooseRandomWalkTarget(nina)) {
        startIdle(nina)
        return
      }
      nina.pose = 'WALK_RANDOM'
      nina.timeLeft = randomBetween(8, 14)
    }

    const startPoopWalk = (nina: NinaRuntime) => {
      const radius = ninaRadius()
      const corners = [...YARD_POOP_CORNERS].sort(() => Math.random() - 0.5)
      for (const corner of corners) {
        const target = {
          x: corner.x * mapImage.naturalWidth,
          y: corner.y * mapImage.naturalHeight,
        }
        const route = findDogRoute(nina, target, radius)
        if (route) {
          nina.pose = 'GO_TO_CORNER'
          nina.path = route
          return true
        }
      }
      return false
    }

    const moveNinaAlongPath = (nina: NinaRuntime, deltaSeconds: number) => {
      const target = nina.path[0]
      if (!target) return true

      const dx = target.x - nina.x
      const dy = target.y - nina.y
      const distance = Math.hypot(dx, dy)
      const radius = ninaRadius()
      nina.flipX = dx < 0

      if (distance <= radius * 0.4) {
        nina.x = target.x
        nina.y = target.y
        nina.path.shift()
        return nina.path.length === 0
      }

      const deceleration = Math.min(1, distance / (radius * 4))
      const step =
        mapImage.naturalWidth *
        NINA_SPEED_PER_SECOND *
        deltaSeconds *
        deceleration
      const nextX = nina.x + (dx / distance) * step
      const nextY = nina.y + (dy / distance) * step
      if (isBlocked(nextX, nextY, ninaRadius(), [yardArea])) {
        nina.path = []
        return true
      }
      nina.x = nextX
      nina.y = nextY
      nina.walkPhase += step * 0.28
      return false
    }

    const updateNina = (deltaSeconds: number) => {
      const nina = ninaRef.current
      if (!nina) return

      nina.poopTimer -= deltaSeconds

      if (
        nina.poopTimer <= 0 &&
        nina.pose !== 'GO_TO_CORNER' &&
        nina.pose !== 'POOP' &&
        !startPoopWalk(nina)
      ) {
        nina.poopTimer = 5
      }

      if (nina.pose === 'WALK_RANDOM') {
        nina.timeLeft -= deltaSeconds
        if (nina.timeLeft <= 0) {
          startIdle(nina)
        } else if (
          moveNinaAlongPath(nina, deltaSeconds) &&
          !chooseRandomWalkTarget(nina)
        ) {
          startIdle(nina)
        }
      } else if (nina.pose === 'GO_TO_CORNER') {
        if (moveNinaAlongPath(nina, deltaSeconds)) {
          nina.pose = 'POOP'
          nina.timeLeft = 2
        }
      } else if (nina.pose === 'POOP') {
        nina.timeLeft -= deltaSeconds
        if (nina.timeLeft <= 0) {
          if (poopsRef.current.length >= MAX_POOPS) poopsRef.current.shift()
          poopsRef.current.push({
            id: nextPoopId,
            x: nina.x,
            y: nina.y,
          })
          nextPoopId += 1
          nina.poopTimer = randomBetween(45, 90)
          startIdle(nina)
        }
      } else {
        nina.timeLeft -= deltaSeconds
        if (nina.timeLeft <= 0) {
          if (nina.pose === 'IDLE' && Math.random() < 0.45) {
            nina.pose = 'SLEEP'
            nina.timeLeft = randomBetween(25, 45)
          } else {
            startRandomWalk(nina)
          }
        }
      }
    }

    const update = (deltaSeconds: number) => {
      if (!mapReady) return

      if (speechBubbleRef.current) {
        speechBubbleRef.current.timeLeft -= deltaSeconds
        if (speechBubbleRef.current.timeLeft <= 0) {
          speechBubbleRef.current = null
        }
      }

      isMoving = false
      let dx = 0
      let dy = 0
      if (keys.has('w') || keys.has('arrowup')) dy -= 1
      if (keys.has('s') || keys.has('arrowdown')) dy += 1
      if (keys.has('a') || keys.has('arrowleft')) dx -= 1
      if (keys.has('d') || keys.has('arrowright')) dx += 1
      if (dx !== 0 && dy !== 0) {
        dx *= Math.SQRT1_2
        dy *= Math.SQRT1_2
      }
      if (dx !== 0 || dy !== 0) {
        const previousX = positionRef.current.x
        const previousY = positionRef.current.y
        if (dy < 0) positionRef.current.direction = 'up'
        else if (dy > 0) positionRef.current.direction = 'down'
        else if (dx < 0) positionRef.current.direction = 'left'
        else positionRef.current.direction = 'right'

        const speed =
          mapImage.naturalWidth * PLAYER_SPEED_PER_SECOND * deltaSeconds
        const nextX = positionRef.current.x + dx * speed
        const nextY = positionRef.current.y + dy * speed
        if (!isBlocked(nextX, positionRef.current.y)) {
          positionRef.current.x = nextX
        }
        if (!isBlocked(positionRef.current.x, nextY)) {
          positionRef.current.y = nextY
        }
        isMoving =
          positionRef.current.x !== previousX ||
          positionRef.current.y !== previousY
      }

      updateUela(deltaSeconds)
      updateNina(deltaSeconds)

      const { x, y } = positionRef.current
      const nextRoom = getRoom(y)
      if (roomRef.current !== nextRoom) {
        roomRef.current = nextRoom
        setRoom(nextRoom)
      }

      let action: Action = null
      const uela = uelaRef.current
      if (
        uela &&
        Math.hypot(uela.x - x, uela.y - y) <=
          mapImage.naturalWidth * UELA_INTERACTION_RADIUS_RATIO
      ) {
        action = { type: 'npc', npcId: 'uela-chelo' }
      } else if (isInsideHitbox(x, y, triggerExit)) {
        action = { type: 'exit' }
      } else {
        const nearbyPoop = poopsRef.current.find(
          (poop) =>
            Math.hypot(poop.x - x, poop.y - y) <= mapImage.naturalWidth * 0.055,
        )
        if (nearbyPoop) {
          action = { type: 'poop', id: nearbyPoop.id }
        }
      }
      nearActionRef.current = action
      setNearAction((current) => (sameAction(current, action) ? current : action))
    }

    const drawNina = (nina: NinaRuntime, screenX: number, screenY: number) => {
      if (!ninaImage.complete || ninaImage.naturalWidth === 0) return

      const frameWidth = ninaImage.naturalWidth / 2
      const frameHeight = ninaImage.naturalHeight / 2
      const frame =
        nina.pose === 'WALK_RANDOM' || nina.pose === 'GO_TO_CORNER'
          ? { column: 0, row: 0 }
          : nina.pose === 'IDLE'
            ? { column: 1, row: 0 }
            : nina.pose === 'SLEEP'
              ? { column: 0, row: 1 }
              : { column: 1, row: 1 }
      const size = mapImage.naturalWidth * NINA_SPRITE_SIZE_RATIO * MAP_SCALE
      const walking =
        nina.pose === 'WALK_RANDOM' || nina.pose === 'GO_TO_CORNER'
      const gait = Math.sin(nina.walkPhase)

      context.save()
      context.translate(
        screenX,
        screenY - (walking ? Math.abs(gait) * size * 0.06 : 0),
      )
      if (walking) context.rotate(gait * 0.055)
      context.scale(
        (nina.flipX ? -1 : 1) * (walking ? 1 - gait * 0.025 : 1),
        walking ? 1 + gait * 0.04 : 1,
      )
      context.drawImage(
        ninaImage,
        frame.column * frameWidth,
        frame.row * frameHeight,
        frameWidth,
        frameHeight,
        -size / 2,
        -size / 2,
        size,
        size,
      )
      context.restore()
    }

    const drawPoopPile = (x: number, y: number, size: number) => {
      context.save()
      context.translate(x, y)
      context.fillStyle = 'rgba(27, 24, 20, 0.22)'
      context.beginPath()
      context.ellipse(0, size * 0.3, size * 0.42, size * 0.11, 0, 0, Math.PI * 2)
      context.fill()

      const fill = context.createLinearGradient(0, -size * 0.4, 0, size * 0.3)
      fill.addColorStop(0, '#9b6035')
      fill.addColorStop(0.55, '#75401f')
      fill.addColorStop(1, '#4d2b1b')
      context.fillStyle = fill
      context.strokeStyle = '#3e281c'
      context.lineWidth = Math.max(1.5, size * 0.055)
      context.lineJoin = 'round'
      context.beginPath()
      context.moveTo(-size * 0.44, size * 0.28)
      context.bezierCurveTo(-size * 0.54, size * 0.12, -size * 0.43, -size * 0.03, -size * 0.25, -size * 0.02)
      context.bezierCurveTo(-size * 0.3, -size * 0.18, -size * 0.1, -size * 0.31, size * 0.06, -size * 0.19)
      context.bezierCurveTo(size * 0.04, -size * 0.38, size * 0.27, -size * 0.43, size * 0.3, -size * 0.22)
      context.bezierCurveTo(size * 0.46, -size * 0.11, size * 0.47, size * 0.12, size * 0.41, size * 0.28)
      context.closePath()
      context.fill()
      context.stroke()

      context.strokeStyle = 'rgba(211, 157, 103, 0.8)'
      context.lineWidth = Math.max(1, size * 0.045)
      context.beginPath()
      context.moveTo(-size * 0.16, size * 0.03)
      context.bezierCurveTo(-size * 0.07, -size * 0.12, size * 0.14, -size * 0.13, size * 0.21, -size * 0.02)
      context.stroke()
      context.restore()
    }

    const drawPoops = (offsetX: number, offsetY: number) => {
      poopsRef.current.forEach((poop) => {
        drawPoopPile(
          offsetX + poop.x * MAP_SCALE,
          offsetY + poop.y * MAP_SCALE,
          mapImage.naturalWidth * 0.032 * MAP_SCALE,
        )
      })
    }

    const drawHitboxes = (offsetX: number, offsetY: number) => {
      context.save()
      context.translate(offsetX, offsetY)
      context.scale(MAP_SCALE, MAP_SCALE)
      context.lineWidth = 2 / MAP_SCALE
      context.strokeStyle = '#ff1744'
      context.fillStyle = 'rgba(255,23,68,0.2)'
      wallHitboxes.forEach((hitbox) => {
        context.beginPath()
        context.moveTo(hitbox[0].x, hitbox[0].y)
        hitbox.slice(1).forEach((point) => context.lineTo(point.x, point.y))
        context.closePath()
        context.fill()
        context.stroke()
      })

      const triggers: Array<{ hitbox: Hitbox; color: string }> = [
        { hitbox: triggerExit, color: '#76ff03' },
      ]
      triggers.forEach(({ hitbox, color }) => {
        context.beginPath()
        context.moveTo(hitbox[0].x, hitbox[0].y)
        hitbox.slice(1).forEach((point) => context.lineTo(point.x, point.y))
        context.closePath()
        context.strokeStyle = color
        context.stroke()
      })
      context.restore()
    }

    const draw = (timestamp: number) => {
      const deltaSeconds =
        previousFrameTime === 0
          ? 0
          : Math.min((timestamp - previousFrameTime) / 1000, 0.05)
      previousFrameTime = timestamp
      update(deltaSeconds)
      context.clearRect(0, 0, viewportWidth, viewportHeight)
      context.fillStyle = '#20232c'
      context.fillRect(0, 0, viewportWidth, viewportHeight)

      if (mapReady) {
        const renderedWidth = mapImage.naturalWidth * MAP_SCALE
        const renderedHeight = mapImage.naturalHeight * MAP_SCALE
        const maxCameraX = Math.max(0, renderedWidth - viewportWidth)
        const maxCameraY = Math.max(0, renderedHeight - viewportHeight)
        const targetX = Math.max(
          0,
          Math.min(maxCameraX, positionRef.current.x * MAP_SCALE - viewportWidth / 2),
        )
        const targetY = Math.max(
          0,
          Math.min(maxCameraY, positionRef.current.y * MAP_SCALE - viewportHeight * 0.66),
        )
        if (!cameraInitialized) {
          cameraX = targetX
          cameraY = targetY
          cameraInitialized = true
        } else {
          cameraX += (targetX - cameraX) * 0.14
          cameraY += (targetY - cameraY) * 0.14
        }
        cameraX = Math.max(0, Math.min(maxCameraX, cameraX))
        cameraY = Math.max(0, Math.min(maxCameraY, cameraY))

        const offsetX =
          renderedWidth <= viewportWidth
            ? (viewportWidth - renderedWidth) / 2
            : -cameraX
        const offsetY =
          renderedHeight <= viewportHeight
            ? (viewportHeight - renderedHeight) / 2
            : -cameraY
        context.drawImage(
          mapImage,
          offsetX,
          offsetY,
          renderedWidth,
          renderedHeight,
        )
        const gait = isMoving ? Math.sin(performance.now() / 160) : 0
        drawPoops(offsetX, offsetY)
        const uela = uelaRef.current
        const nina = ninaRef.current
        const player = positionRef.current
        const renderables: Array<{ y: number; render: () => void }> = [
          {
            y: player.y,
            render: () =>
              drawCharacter(
                context,
                character,
                portraitImage,
                offsetX + player.x * MAP_SCALE,
                offsetY + player.y * MAP_SCALE,
                gait,
                HOUSE_CHARACTER_SCALE,
              ),
          },
        ]
        if (uela) {
          renderables.push({
            y: uela.y,
            render: () =>
              drawCharacter(
                context,
                UELA_CHELO_SPRITE,
                cheloImage,
                offsetX + uela.x * MAP_SCALE,
                offsetY + uela.y * MAP_SCALE,
                uela.path.length > 0 ? Math.sin(uela.walkPhase) : 0,
                HOUSE_CHARACTER_SCALE,
              ),
          })
        }
        if (nina) {
          renderables.push({
            y: nina.y,
            render: () =>
              drawNina(
                nina,
                offsetX + nina.x * MAP_SCALE,
                offsetY + nina.y * MAP_SCALE,
              ),
          })
        }
        renderables.sort((first, second) => first.y - second.y)
        renderables.forEach(({ render }) => render())
        const speechBubble = speechBubbleRef.current
        if (speechBubble && uela) {
          drawSpeechBubble(
            context,
            offsetX + uela.x * MAP_SCALE,
            offsetY + uela.y * MAP_SCALE,
            speechBubble.text,
            viewportWidth,
          )
        }
        if (DEBUG_HITBOXES) drawHitboxes(offsetX, offsetY)
      }

      frameId = requestAnimationFrame(draw)
    }
    frameId = requestAnimationFrame(draw)

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      if (
        ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'e'].includes(
          key,
        )
      ) {
        event.preventDefault()
        if (key === 'e') {
          if (!event.repeat) interactRef.current()
        } else {
          keys.add(key)
        }
      }
    }
    const handleKeyUp = (event: KeyboardEvent) => {
      keys.delete(event.key.toLowerCase())
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      keys.clear()
      mapImage.onload = null
      mapImage.onerror = null
      cheloImage.onerror = null
      ninaImage.onerror = null
    }
  }, [character])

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
      onContextMenu={(event) => event.preventDefault()}
      className="grid h-12 w-12 touch-none place-items-center rounded-2xl border border-amber-900/20 bg-[#fffaf0]/95 text-xl font-black text-amber-950 shadow-md active:bg-amber-100"
    >
      {direction === 'up' ? '▲' : direction === 'down' ? '▼' : direction === 'left' ? '◀' : '▶'}
    </button>
  )

  const talkingNpc =
    nearAction?.type === 'npc'
      ? NPCS.find((npc) => npc.id === nearAction.npcId)
      : undefined
  const actionLabel = talkingNpc
    ? `Hablar con ${talkingNpc.name}`
    : nearAction?.type === 'exit'
      ? 'Salir al pueblo'
      : nearAction?.type === 'poop'
        ? 'Limpiar caca'
        : null

  return (
    <main className="relative h-svh overflow-hidden bg-[#20232c]">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full"
        aria-label={`Plano cenital de la Casa de la Uela: ${room}`}
      />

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

      {assetError && (
        <p
          role="alert"
          className="absolute left-1/2 top-20 z-30 -translate-x-1/2 rounded-xl bg-red-950/95 px-4 py-3 text-center font-bold text-white"
        >
          {assetError}
        </p>
      )}

      {actionLabel && (
        <button
          type="button"
          onClick={() => interactRef.current()}
          className="absolute bottom-28 left-1/2 z-20 flex min-h-9 -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#c8b99f] bg-[#e9dcc6]/95 px-3 py-1.5 text-xs font-bold text-[#4d4031] shadow-md active:scale-[0.98] active:bg-[#dfcfb4]"
        >
          {nearAction?.type === 'poop' ? (
            <Trash2 className="h-4 w-4" />
          ) : (
            <DoorOpen className="h-4 w-4" />
          )}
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

    </main>
  )
}
