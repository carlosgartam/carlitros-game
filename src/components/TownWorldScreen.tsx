import { useEffect, useRef, useState } from 'react'
import { DoorOpen, MapPin, UserRound } from 'lucide-react'
import { LOCATIONS } from '../data/locations'
import type { CharacterDefinition, WorldPosition } from '../types/world'

interface TownWorldScreenProps {
  character: CharacterDefinition
  initialPosition: WorldPosition
  onPositionChange: (position: WorldPosition) => void
  onEnterLocation: (locationId: string) => void
  onChangeCharacter: () => void
}

const WORLD_WIDTH = 800
const WORLD_HEIGHT = 600
const PLAYER_RADIUS = 15
const SIDEWALK_TOP = 350
const ROAD_TOP = 420
const PLAYER_TOP = SIDEWALK_TOP + PLAYER_RADIUS

type Direction = WorldPosition['direction']
type FacadeBounds = { top: number; bottom: number; left: number; right: number }
type FacadeAsset = { image: HTMLImageElement; bounds?: FacadeBounds }
type FacadePlacement = { x: number; top: number; width: number; bottom: number }
type FacadeRenderLayout = {
  imageLeft: number
  imageTop: number
  imageWidth: number
  imageHeight: number
  visibleLeft: number
}

export function TownWorldScreen({
  character,
  initialPosition,
  onPositionChange,
  onEnterLocation,
  onChangeCharacter,
}: TownWorldScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const positionRef = useRef<WorldPosition>({
    ...initialPosition,
    x: Math.max(PLAYER_RADIUS, Math.min(WORLD_WIDTH - PLAYER_RADIUS, initialPosition.x)),
    y: Math.max(PLAYER_TOP, Math.min(WORLD_HEIGHT - PLAYER_RADIUS, initialPosition.y)),
  })
  const keysRef = useRef(new Set<string>())
  const canEnterRef = useRef(false)
  const [canEnter, setCanEnter] = useState(false)
  const [nearLabel, setNearLabel] = useState('')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return

    let frameId = 0
    let lastSave = 0
    let isMoving = false
    const portraitImage = new Image()
    portraitImage.src = character.portraitUrl
    const loadFacadeAsset = (src: string): FacadeAsset => {
      const asset: FacadeAsset = { image: new Image() }
      asset.image.addEventListener('load', () => {
        const boundsCanvas = document.createElement('canvas')
        boundsCanvas.width = asset.image.naturalWidth
        boundsCanvas.height = asset.image.naturalHeight
        const boundsContext = boundsCanvas.getContext('2d', { willReadFrequently: true })
        if (!boundsContext) {
          console.error(`Could not inspect facade image: ${src}`)
          return
        }

        boundsContext.drawImage(asset.image, 0, 0)
        const pixels = boundsContext.getImageData(
          0,
          0,
          asset.image.naturalWidth,
          asset.image.naturalHeight,
        ).data
        let top = asset.image.naturalHeight
        let bottom = -1
        let left = asset.image.naturalWidth
        let right = -1
        for (let y = 0; y < asset.image.naturalHeight; y += 1) {
          for (let x = 0; x < asset.image.naturalWidth; x += 1) {
            if (pixels[(y * asset.image.naturalWidth + x) * 4 + 3] > 8) {
              top = Math.min(top, y)
              bottom = Math.max(bottom, y)
              left = Math.min(left, x)
              right = Math.max(right, x)
            }
          }
        }

        if (bottom >= top && right >= left) {
          asset.bounds = { top, bottom: bottom + 1, left, right: right + 1 }
        } else {
          console.error(`Facade image contains no visible pixels: ${src}`)
        }
      })
      asset.image.addEventListener('error', () => {
        console.error(`Failed to load facade image: ${src}`)
      }, { once: true })
      asset.image.src = src
      return asset
    }

    const grandmaFacade = loadFacadeAsset('/assets/casa-uela-fachada-juego.png')
    const camargaFacade = loadFacadeAsset('/assets/camarga.webp')
    const townhallFacade = loadFacadeAsset('/assets/ayuntamiento-final.png')

    const getFacadeRenderLayout = (
      asset: FacadeAsset,
      facade: FacadePlacement,
      fitVisibleWidth: boolean,
      bleed: number,
    ): FacadeRenderLayout | undefined => {
      const bounds = asset.bounds
      if (!bounds) return undefined

      const scale = fitVisibleWidth
        ? (facade.width + bleed * 2) / (bounds.right - bounds.left)
        : (facade.width + bleed * 2) / asset.image.naturalWidth
      const imageWidth = asset.image.naturalWidth * scale
      const imageHeight = asset.image.naturalHeight * scale
      const imageLeft = fitVisibleWidth
        ? facade.x - bleed - bounds.left * scale
        : facade.x + facade.width + bleed - bounds.right * scale
      const imageTop = facade.bottom - bounds.bottom * scale
      const visibleLeft = imageLeft + bounds.left * scale
      return { imageLeft, imageTop, imageWidth, imageHeight, visibleLeft }
    }

    const drawFacadeAsset = (asset: FacadeAsset, layout: FacadeRenderLayout) => {
      context.drawImage(
        asset.image,
        layout.imageLeft,
        layout.imageTop,
        layout.imageWidth,
        layout.imageHeight,
      )
    }

    const drawLeftHouseExtension = (facade: FacadePlacement, width: number) => {
      const extensionWidth = Math.max(0, width)
      if (extensionWidth < 1) return

      const stoneTop = facade.bottom - 112
      context.fillStyle = '#b76f48'
      context.fillRect(0, facade.top - 8, extensionWidth, 12)
      context.strokeStyle = '#26344f'
      context.lineWidth = 2
      context.strokeRect(0, facade.top - 8, extensionWidth, 12)
      for (let tileX = 0; tileX < extensionWidth; tileX += 9) {
        context.beginPath()
        context.moveTo(tileX, facade.top - 8)
        context.lineTo(tileX + 5, facade.top + 3)
        context.stroke()
      }

      context.fillStyle = '#e3a76f'
      context.fillRect(0, facade.top + 4, extensionWidth, stoneTop - facade.top - 4)
      context.fillStyle = '#d7c8a9'
      context.fillRect(0, stoneTop, extensionWidth, facade.bottom - stoneTop)
      context.strokeStyle = '#aa9a7c'
      context.lineWidth = 1.5
      for (let rowY = stoneTop + 22; rowY < facade.bottom; rowY += 24) {
        context.beginPath()
        context.moveTo(0, rowY)
        context.lineTo(extensionWidth, rowY)
        context.stroke()
      }
      for (let columnX = 14; columnX < extensionWidth; columnX += 24) {
        context.beginPath()
        context.moveTo(columnX, stoneTop)
        context.lineTo(columnX, facade.bottom)
        context.stroke()
      }
    }
    const buildings = [
      { x: 0, y: 100, width: 210, height: SIDEWALK_TOP - 100 },
      { x: 210, y: 145, width: 130, height: SIDEWALK_TOP - 145 },
      { x: 340, y: 65, width: 300, height: SIDEWALK_TOP - 65 },
      { x: 640, y: 120, width: 160, height: SIDEWALK_TOP - 120 },
    ]

    const grandma = LOCATIONS[0].exterior

    const isBlocked = (x: number, y: number) => {
      if (
        x < PLAYER_RADIUS ||
        x > WORLD_WIDTH - PLAYER_RADIUS ||
        y < PLAYER_TOP ||
        y > WORLD_HEIGHT - PLAYER_RADIUS
      ) {
        return true
      }

      return buildings.some((building) => {
        return (
          x + PLAYER_RADIUS > building.x &&
          x - PLAYER_RADIUS < building.x + building.width &&
          y + PLAYER_RADIUS > building.y &&
          y - PLAYER_RADIUS < building.y + building.height
        )
      })
    }

    const setDirection = (direction: Direction) => {
      positionRef.current = { ...positionRef.current, direction }
    }

    const update = () => {
      isMoving = false
      const keys = keysRef.current
      let dx = 0
      let dy = 0

      if (keys.has('w') || keys.has('arrowup')) dy -= 1
      if (keys.has('s') || keys.has('arrowdown')) dy += 1
      if (keys.has('a') || keys.has('arrowleft')) dx -= 1
      if (keys.has('d') || keys.has('arrowright')) dx += 1

      if (dx !== 0 && dy !== 0) {
        dx *= 0.707
        dy *= 0.707
      }

      if (dx !== 0 || dy !== 0) {
        const previousX = positionRef.current.x
        const previousY = positionRef.current.y
        if (dy < 0) setDirection('up')
        else if (dy > 0) setDirection('down')
        else if (dx < 0) setDirection('left')
        else if (dx > 0) setDirection('right')

        const speed = 1.2
        const nextX = positionRef.current.x + dx * speed
        const nextY = positionRef.current.y + dy * speed

        if (!isBlocked(nextX, positionRef.current.y)) {
          positionRef.current = { ...positionRef.current, x: nextX }
        }
        if (!isBlocked(positionRef.current.x, nextY)) {
          positionRef.current = { ...positionRef.current, y: nextY }
        }
        isMoving =
          positionRef.current.x !== previousX ||
          positionRef.current.y !== previousY

        const now = performance.now()
        if (now - lastSave > 500) {
          onPositionChange({ ...positionRef.current })
          lastSave = now
        }
      }

      const distanceToDoor = Math.hypot(
        positionRef.current.x - (grandma.x + grandma.width / 2),
        positionRef.current.y - (grandma.y + grandma.height),
      )
      const near = distanceToDoor < 72
      canEnterRef.current = near
      setCanEnter((current) => current === near ? current : near)
      setNearLabel((current) => current === (near ? grandma.label : '') ? current : (near ? grandma.label : ''))
    }

    const drawCafeChair = (centerX: number, baseY: number, plasticColor: string) => {
      context.save()
      context.strokeStyle = '#55595a'
      context.lineWidth = 2
      context.beginPath()
      context.moveTo(centerX - 7, baseY - 11)
      context.lineTo(centerX - 10, baseY + 9)
      context.moveTo(centerX + 7, baseY - 11)
      context.lineTo(centerX + 10, baseY + 9)
      context.moveTo(centerX - 7, baseY - 10)
      context.lineTo(centerX + 7, baseY - 10)
      context.stroke()

      context.fillStyle = plasticColor
      context.strokeStyle = '#632c2b'
      context.lineWidth = 1.5
      context.beginPath()
      context.moveTo(centerX - 8, baseY - 13)
      context.lineTo(centerX - 8, baseY - 29)
      context.quadraticCurveTo(centerX, baseY - 34, centerX + 8, baseY - 29)
      context.lineTo(centerX + 8, baseY - 13)
      context.quadraticCurveTo(centerX, baseY - 9, centerX - 8, baseY - 13)
      context.closePath()
      context.fill()
      context.stroke()
      context.beginPath()
      context.moveTo(centerX - 9, baseY - 13)
      context.lineTo(centerX + 9, baseY - 13)
      context.lineTo(centerX + 11, baseY - 9)
      context.lineTo(centerX - 11, baseY - 9)
      context.closePath()
      context.fill()
      context.stroke()
      context.beginPath()
      context.moveTo(centerX - 8, baseY - 23)
      context.quadraticCurveTo(centerX, baseY - 25, centerX + 8, baseY - 23)
      context.strokeStyle = '#d56a67'
      context.lineWidth = 1
      context.stroke()
      context.restore()
    }

    const drawCafeTable = (centerX: number, topY: number, tableColor: string) => {
      context.save()
      context.strokeStyle = '#55595a'
      context.lineWidth = 2
      context.beginPath()
      context.moveTo(centerX - 16, topY + 6)
      context.lineTo(centerX - 18, topY + 27)
      context.moveTo(centerX + 16, topY + 6)
      context.lineTo(centerX + 18, topY + 27)
      context.moveTo(centerX - 18, topY + 24)
      context.lineTo(centerX + 18, topY + 24)
      context.stroke()
      context.fillStyle = tableColor
      context.strokeStyle = '#5c3432'
      context.beginPath()
      context.moveTo(centerX - 22, topY)
      context.lineTo(centerX + 22, topY)
      context.lineTo(centerX + 18, topY + 8)
      context.lineTo(centerX - 18, topY + 8)
      context.closePath()
      context.fill()
      context.stroke()
      context.restore()
    }

    const drawFacade = (
      x: number,
      top: number,
      width: number,
      bottom: number,
      wall: string,
      trim: string,
      label: string,
      style: 'grandma' | 'camarga' | 'townhall' | 'music',
    ) => {
      const height = bottom - top
      context.save()
      context.strokeStyle = '#26344f'
      context.lineWidth = 4
      context.lineJoin = 'round'

      context.fillStyle = 'rgba(31, 41, 55, 0.18)'
      context.beginPath()
      context.ellipse(x + width / 2, bottom + 12, width * 0.55, 14, 0, 0, Math.PI * 2)
      context.fill()

      context.fillStyle = wall
      context.fillRect(x, top, width, height)
      context.strokeRect(x, top, width, height)

      context.fillStyle = trim
      context.fillRect(x - 4, top + 8, width + 8, 12)
      context.strokeRect(x - 4, top + 8, width + 8, 12)
      context.fillStyle = style === 'townhall' ? '#3d4045' : '#d5a866'
      const baseHeight = style === 'townhall' ? 18 : 12
      context.fillRect(x, bottom - baseHeight, width, baseHeight)
      context.strokeRect(x, bottom - baseHeight, width, baseHeight)

      if (style === 'camarga') {
        context.strokeStyle = 'rgba(107, 77, 34, 0.28)'
        context.lineWidth = 1
        for (let rowY = top + 20, row = 0; rowY < bottom; rowY += 22, row += 1) {
          context.beginPath()
          context.moveTo(x + 2, rowY)
          context.lineTo(x + width - 2, rowY)
          context.stroke()
          const offset = row % 2 === 0 ? 0 : 20
          for (let stoneX = x + offset; stoneX < x + width; stoneX += 40) {
            context.beginPath()
            context.moveTo(stoneX, rowY)
            context.lineTo(stoneX, rowY + 22)
            context.stroke()
          }
        }
      }

      if (style === 'grandma') {
        context.fillStyle = '#b76f48'
        context.fillRect(x - 5, top - 8, width + 10, 11)
        context.strokeRect(x - 5, top - 8, width + 10, 11)
        for (let tile = 0; tile < Math.ceil((width + 10) / 8); tile += 1) {
          context.beginPath()
          context.moveTo(x - 5 + tile * 8, top - 8)
          context.lineTo(x - 1 + tile * 8, top + 3)
          context.stroke()
        }
        context.fillStyle = '#fff4d8'
        context.fillRect(x + 24, top + 24, width - 48, 23)
        context.strokeRect(x + 24, top + 24, width - 48, 23)
        context.fillStyle = '#61483a'
        context.font = 'bold 9px system-ui'
        context.textAlign = 'center'
        context.fillText(label, x + width / 2, top + 40)
      } else if (style !== 'camarga') {
        context.fillStyle = '#f8edcf'
        const signY = style === 'townhall' ? top + 76 : top + 26
        const signHeight = style === 'townhall' ? 26 : 27
        context.fillRect(x + 12, signY, width - 24, signHeight)
        context.strokeRect(x + 12, signY, width - 24, signHeight)
        context.fillStyle = '#493e36'
        context.font = style === 'townhall' ? 'bold 13px system-ui' : 'bold 11px system-ui'
        context.textAlign = 'center'
        context.fillText(
          label,
          x + width / 2,
          signY + (style === 'townhall' ? 18 : 18),
        )
      }

      if (style === 'grandma') {
        const stoneY = bottom - 112
        context.fillStyle = '#d7c8a9'
        context.fillRect(x, stoneY, width, bottom - stoneY - 12)
        context.strokeStyle = '#aa9a7c'
        context.lineWidth = 2
        for (let row = 0; row < 4; row += 1) {
          const rowY = stoneY + row * 24
          context.beginPath()
          context.moveTo(x, rowY)
          context.lineTo(x + width, rowY)
          context.stroke()
          const offset = row % 2 === 0 ? 0 : 25
          for (let columnX = x + offset; columnX < x + width; columnX += 50) {
            context.beginPath()
            context.moveTo(columnX, rowY)
            context.lineTo(columnX, rowY + 24)
            context.stroke()
          }
        }
      }

      const windowY =
        style === 'grandma'
          ? top + 48
          : top + Math.max(76, height * 0.38)
      const windowWidth = style === 'townhall' ? 46 : style === 'grandma' ? 46 : 38
      const windowHeight = style === 'townhall' ? 62 : style === 'grandma' ? 54 : 54
      const windowXs =
        style === 'grandma' || style === 'camarga'
          ? []
          : width < windowWidth * 2 + 45
            ? [x + (width - windowWidth) / 2]
            : [x + 25, x + width - windowWidth - 25]

      for (const windowX of windowXs) {
        if (style === 'townhall') {
          context.fillStyle = '#f6f1e6'
          context.fillRect(windowX - 8, windowY - 8, windowWidth + 16, windowHeight + 16)
          context.strokeStyle = '#c9c3b7'
          context.lineWidth = 2
          context.strokeRect(windowX - 8, windowY - 8, windowWidth + 16, windowHeight + 16)
        }
        context.fillStyle = '#78aabd'
        context.fillRect(windowX, windowY, windowWidth, windowHeight)
        context.strokeRect(windowX, windowY, windowWidth, windowHeight)
        context.beginPath()
        context.moveTo(windowX + windowWidth / 2, windowY)
        context.lineTo(windowX + windowWidth / 2, windowY + windowHeight)
        context.moveTo(windowX, windowY + windowHeight / 2)
        context.lineTo(windowX + windowWidth, windowY + windowHeight / 2)
        context.stroke()
        if (style === 'camarga') {
          context.fillStyle = '#a75d43'
          context.fillRect(windowX - 5, windowY, 5, windowHeight)
          context.fillRect(windowX + windowWidth, windowY, 5, windowHeight)
        }
        context.fillStyle = '#fff1d2'
        context.fillRect(windowX - 4, windowY - 5, windowWidth + 8, 6)
        context.strokeRect(windowX - 4, windowY - 5, windowWidth + 8, 6)
      }

      if (style === 'camarga') {
        const awningX = x + 8
        const awningY = top + 54
        const awningWidth = width - 16
        const awningDepth = 11
        const awningFrontY = awningY + awningDepth
        const awningFrontX = awningX - 4
        const awningFrontWidth = awningWidth + 8
        const awningHeight = 42
        context.fillStyle = '#d6bd78'
        context.strokeStyle = '#342f27'
        context.lineWidth = 2
        context.beginPath()
        context.moveTo(awningX, awningY)
        context.lineTo(awningX + awningWidth, awningY)
        context.lineTo(awningFrontX + awningFrontWidth, awningFrontY)
        context.lineTo(awningFrontX, awningFrontY)
        context.closePath()
        context.fill()
        context.stroke()

        context.fillStyle = '#e8d18c'
        context.strokeStyle = '#342f27'
        context.lineWidth = 3
        context.beginPath()
        context.moveTo(awningFrontX, awningFrontY)
        context.lineTo(awningFrontX + awningFrontWidth, awningFrontY)
        context.lineTo(awningFrontX + awningFrontWidth, awningFrontY + awningHeight - 8)
        for (let scallop = 8; scallop >= 0; scallop -= 1) {
          const scallopX = awningFrontX + scallop * (awningFrontWidth / 8)
          context.quadraticCurveTo(
            scallopX - awningFrontWidth / 16,
            awningFrontY + awningHeight + 3,
            scallopX - awningFrontWidth / 8,
            awningFrontY + awningHeight - 8,
          )
        }
        context.closePath()
        context.fill()
        context.stroke()
        context.beginPath()
        context.moveTo(awningFrontX + 3, awningFrontY + 2)
        context.lineTo(awningFrontX + awningFrontWidth - 3, awningFrontY + 2)
        context.stroke()
        context.fillStyle = '#26231f'
        context.font = 'bold 14px system-ui'
        context.textAlign = 'center'
        context.fillText('LA CAMARGA', x + width / 2, awningFrontY + 27)

        const storefrontX = x + 22
        const storefrontY = awningFrontY + awningHeight - 3
        const storefrontWidth = width - 44
        const storefrontHeight = bottom - storefrontY - 8
        context.fillStyle = '#392f27'
        context.fillRect(storefrontX, storefrontY, storefrontWidth, storefrontHeight)
        context.fillStyle = '#e9e3d3'
        context.fillRect(storefrontX - 7, storefrontY - 4, 7, storefrontHeight + 8)
        context.fillRect(storefrontX + storefrontWidth, storefrontY - 4, 7, storefrontHeight + 8)
        context.fillRect(storefrontX - 7, storefrontY - 4, storefrontWidth + 14, 7)
        const curtainX = storefrontX + 4
        const curtainWidth = storefrontWidth - 8
        context.fillStyle = '#b7aa8d'
        context.fillRect(curtainX, storefrontY + 5, curtainWidth, storefrontHeight - 10)
        context.strokeStyle = '#72644f'
        context.lineWidth = 2
        for (let foldX = curtainX + 4; foldX < curtainX + curtainWidth; foldX += 7) {
          context.beginPath()
          context.moveTo(foldX, storefrontY + 7)
          context.lineTo(foldX, storefrontY + storefrontHeight - 7)
          context.stroke()
        }

        context.save()
        context.beginPath()
        context.rect(x + 2, bottom + 2, width - 4, ROAD_TOP - bottom - 4)
        context.clip()
        drawCafeChair(x + 18, bottom + 38, '#b72d31')
        drawCafeChair(x + 66, bottom + 40, '#a82329')
        drawCafeChair(x + 81, bottom + 48, '#242629')
        drawCafeChair(x + 114, bottom + 46, '#b72d31')
        drawCafeTable(x + 41, bottom + 17, '#bd2c30')
        drawCafeTable(x + 98, bottom + 27, '#a8242a')
        context.restore()
      }

      if (style === 'townhall') {
        const balconyY = top + 183
        context.fillStyle = '#e8e3d8'
        context.fillRect(x + 8, balconyY, width - 16, 8)
        context.strokeStyle = '#8b877e'
        context.lineWidth = 2
        context.strokeRect(x + 8, balconyY, width - 16, 8)
        context.strokeStyle = '#303438'
        context.lineWidth = 2
        context.beginPath()
        context.moveTo(x + 14, balconyY - 23)
        context.lineTo(x + width - 14, balconyY - 23)
        context.moveTo(x + 14, balconyY - 23)
        context.lineTo(x + 14, balconyY + 6)
        context.moveTo(x + width - 14, balconyY - 23)
        context.lineTo(x + width - 14, balconyY + 6)
        for (let railX = x + 24; railX < x + width - 14; railX += 10) {
          context.moveTo(railX, balconyY - 23)
          context.lineTo(railX, balconyY + 6)
        }
        context.stroke()

        const groundWindowY = bottom - 86
        const groundWindowWidth = 38
        const groundWindowHeight = 58
        for (const groundWindowX of [x + 25, x + width - groundWindowWidth - 25]) {
          context.fillStyle = '#f6f1e6'
          context.fillRect(groundWindowX - 6, groundWindowY - 6, groundWindowWidth + 12, groundWindowHeight + 12)
          context.fillStyle = '#64899b'
          context.fillRect(groundWindowX, groundWindowY, groundWindowWidth, groundWindowHeight)
          context.strokeStyle = '#34383a'
          context.lineWidth = 3
          context.strokeRect(groundWindowX, groundWindowY, groundWindowWidth, groundWindowHeight)
          context.beginPath()
          for (let barX = groundWindowX + 7; barX < groundWindowX + groundWindowWidth; barX += 7) {
            context.moveTo(barX, groundWindowY + 2)
            context.lineTo(barX, groundWindowY + groundWindowHeight - 2)
          }
          context.moveTo(groundWindowX + 2, groundWindowY + 19)
          context.lineTo(groundWindowX + groundWindowWidth - 2, groundWindowY + 19)
          context.stroke()
        }
      }

      if (style === 'grandma') {
        const balconyY = top + 116
        const balconyLeft = x + width / 2 - 40
        const balconyRight = x + width / 2 + 40
        context.fillStyle = '#e7dcc1'
        context.fillRect(balconyLeft - 7, balconyY, balconyRight - balconyLeft + 14, 8)
        context.strokeRect(balconyLeft - 7, balconyY, balconyRight - balconyLeft + 14, 8)
        context.strokeStyle = '#59645d'
        context.lineWidth = 2
        context.beginPath()
        context.moveTo(balconyLeft + 3, balconyY - 24)
        context.lineTo(balconyRight - 3, balconyY - 24)
        context.lineTo(balconyRight - 3, balconyY + 2)
        context.moveTo(balconyLeft + 3, balconyY - 24)
        context.lineTo(balconyLeft + 3, balconyY + 2)
        for (let railX = balconyLeft + 9; railX < balconyRight - 3; railX += 9) {
          context.moveTo(railX, balconyY - 24)
          context.lineTo(railX, balconyY + 2)
        }
        context.stroke()

        const groundWindowX = x + 18
        const groundWindowY = bottom - 105
        const groundWindowWidth = 48
        const groundWindowHeight = 70
        context.fillStyle = '#8eb4b6'
        context.fillRect(groundWindowX, groundWindowY, groundWindowWidth, groundWindowHeight)
        context.strokeStyle = '#6e6557'
        context.lineWidth = 3
        context.strokeRect(groundWindowX, groundWindowY, groundWindowWidth, groundWindowHeight)
        context.beginPath()
        for (let barX = groundWindowX + 8; barX < groundWindowX + groundWindowWidth; barX += 8) {
          context.moveTo(barX, groundWindowY + 2)
          context.lineTo(barX, groundWindowY + groundWindowHeight - 2)
        }
        context.moveTo(groundWindowX + 2, groundWindowY + 15)
        context.lineTo(groundWindowX + groundWindowWidth - 2, groundWindowY + 15)
        context.stroke()
      }

      if (style === 'townhall') {
        const flagWidth = 82
        const flagHeight = 48
        const flagY = top + 19
        const flagXs = [x + 24, x + width - flagWidth - 24]

        flagXs.forEach((flagX, flagIndex) => {
          context.save()
          context.translate(flagX, flagY)
          context.fillStyle = '#77736a'
          context.fillRect(-5, -8, 4, flagHeight + 12)
          context.beginPath()
          context.arc(-3, -9, 3, 0, Math.PI * 2)
          context.fill()

          context.fillStyle = '#f4d42b'
          context.fillRect(0, 0, flagWidth, flagHeight)
          for (let stripeY = 5; stripeY < flagHeight; stripeY += 10) {
            context.fillStyle = '#c92532'
            context.fillRect(0, stripeY, flagWidth, 5)
          }

          if (flagIndex === 0) {
            const shieldX = flagWidth / 2
            context.fillStyle = '#d7b33e'
            context.beginPath()
            context.moveTo(shieldX - 11, 12)
            context.lineTo(shieldX + 11, 12)
            context.lineTo(shieldX + 10, 28)
            context.quadraticCurveTo(shieldX, 39, shieldX - 10, 28)
            context.closePath()
            context.fill()
            context.fillStyle = '#c92532'
            context.fillRect(shieldX - 8, 15, 16, 13)
            context.fillStyle = '#f4d42b'
            for (let barY = 17; barY < 27; barY += 4) {
              context.fillRect(shieldX - 7, barY, 14, 2)
            }
            context.fillStyle = '#222'
            context.beginPath()
            context.moveTo(shieldX, 11)
            context.lineTo(shieldX - 14, 5)
            context.lineTo(shieldX - 11, 13)
            context.lineTo(shieldX - 5, 10)
            context.lineTo(shieldX, 14)
            context.lineTo(shieldX + 5, 10)
            context.lineTo(shieldX + 11, 13)
            context.lineTo(shieldX + 14, 5)
            context.closePath()
            context.fill()
            context.fillStyle = '#d7b33e'
            context.fillRect(shieldX - 7, 7, 14, 3)
            for (let jewelX = shieldX - 5; jewelX <= shieldX + 5; jewelX += 5) {
              context.beginPath()
              context.arc(jewelX, 5, 2, 0, Math.PI * 2)
              context.fill()
            }
          } else {
            const blueWidth = 25
            context.fillStyle = '#0874b9'
            context.fillRect(0, 0, blueWidth, flagHeight)
            context.fillStyle = '#c92532'
            context.fillRect(blueWidth, 0, 7, flagHeight)
            for (let dotY = 5; dotY < flagHeight; dotY += 10) {
              context.fillStyle = '#fff'
              context.beginPath()
              context.arc(blueWidth + 3.5, dotY, 1.8, 0, Math.PI * 2)
              context.fill()
            }
            for (let flowerY = 8; flowerY < flagHeight; flowerY += 16) {
              context.fillStyle = '#f4d42b'
              context.beginPath()
              context.arc(8, flowerY, 3, 0, Math.PI * 2)
              context.arc(13, flowerY - 3, 3, 0, Math.PI * 2)
              context.arc(18, flowerY, 3, 0, Math.PI * 2)
              context.arc(13, flowerY + 3, 3, 0, Math.PI * 2)
              context.fill()
              context.fillRect(12, flowerY + 2, 2, 5)
            }
          }

          context.strokeStyle = '#493e36'
          context.lineWidth = 1.5
          context.strokeRect(0, 0, flagWidth, flagHeight)
          context.restore()
        })
      }

      if (style === 'music') {
        context.fillStyle = '#62895c'
        context.fillRect(x + 20, top + 60, width - 40, 13)
        context.strokeRect(x + 20, top + 60, width - 40, 13)
        context.fillStyle = '#fff3d4'
        context.font = 'bold 9px system-ui'
        context.fillText('♫  ♫  ♫', x + width / 2, top + 70)
      }

      if (style === 'grandma') {
        const doorX = x + width - 65
        const doorTop = bottom - 82
        const doorWidth = 48
        const doorHeight = 82
        context.fillStyle = '#f8edcf'
        context.fillRect(doorX - 7, doorTop - 7, doorWidth + 14, doorHeight + 7)
        context.strokeStyle = '#fff8e8'
        context.lineWidth = 4
        context.strokeRect(doorX - 7, doorTop - 7, doorWidth + 14, doorHeight + 7)

        context.fillStyle = '#c9c3ae'
        context.fillRect(doorX, doorTop, doorWidth, doorHeight)
        context.strokeStyle = '#333a3b'
        context.lineWidth = 2.5
        context.strokeRect(doorX, doorTop, doorWidth, doorHeight)
        context.beginPath()
        for (let barX = doorX + 8; barX < doorX + doorWidth; barX += 8) {
          context.moveTo(barX, doorTop + 2)
          context.lineTo(barX, doorTop + doorHeight - 2)
        }
        for (let barY = doorTop + 17; barY < doorTop + doorHeight; barY += 17) {
          context.moveTo(doorX + 2, barY)
          context.lineTo(doorX + doorWidth - 2, barY)
        }
        context.stroke()

        context.lineWidth = 2
        for (let diamondY = doorTop + 14; diamondY < doorTop + doorHeight - 8; diamondY += 17) {
          context.beginPath()
          context.moveTo(doorX + 5, diamondY)
          context.quadraticCurveTo(doorX + doorWidth / 2, diamondY - 11, doorX + doorWidth - 5, diamondY)
          context.quadraticCurveTo(doorX + doorWidth / 2, diamondY + 11, doorX + 5, diamondY)
          context.stroke()
        }
        context.fillStyle = '#fff2d6'
        context.fillRect(doorX - 7, doorTop + doorHeight - 5, doorWidth + 14, 8)
        context.strokeStyle = '#b7a88a'
        context.lineWidth = 2
        context.strokeRect(doorX - 7, doorTop + doorHeight - 5, doorWidth + 14, 8)
      } else if (style !== 'camarga') {
        context.fillStyle = style === 'townhall' ? '#f6f1e6' : '#95664b'
        const doorWidth = style === 'townhall' ? 48 : 40
        const doorX = x + width / 2 - doorWidth / 2
        const doorTop = bottom - 75
        if (style === 'townhall') {
          context.fillRect(doorX - 9, doorTop - 8, doorWidth + 18, 83)
          context.strokeRect(doorX - 9, doorTop - 8, doorWidth + 18, 83)
        }
        context.fillStyle = style === 'townhall' ? '#4c372b' : '#95664b'
        context.fillRect(doorX, doorTop, doorWidth, 75)
        context.strokeRect(doorX, doorTop, doorWidth, 75)
        if (style === 'townhall') {
          context.fillStyle = '#6f5340'
          context.fillRect(doorX + 5, doorTop + 8, doorWidth - 10, 25)
          context.fillRect(doorX + 5, doorTop + 39, doorWidth - 10, 28)
        }
        context.fillStyle = '#e5c27e'
        context.beginPath()
        context.arc(doorX + doorWidth - 9, doorTop + 40, 3, 0, Math.PI * 2)
        context.fill()
      }

      context.restore()
    }


    const draw = () => {
      update()

      context.clearRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
      context.fillStyle = '#8fc3e2'
      context.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT)

      context.fillStyle = '#86b86a'
      context.fillRect(0, 285, WORLD_WIDTH, SIDEWALK_TOP - 285)

      context.fillStyle = '#c9b99d'
      context.fillRect(0, SIDEWALK_TOP, WORLD_WIDTH, ROAD_TOP - SIDEWALK_TOP)
      context.strokeStyle = '#aa9a7c'
      context.lineWidth = 2
      for (let y = SIDEWALK_TOP + 18; y < ROAD_TOP; y += 18) {
        context.beginPath()
        context.moveTo(0, y)
        context.lineTo(WORLD_WIDTH, y)
        context.stroke()
        const offset = Math.floor((y - SIDEWALK_TOP) / 18) % 2 === 0 ? 0 : 20
        for (let x = offset; x < WORLD_WIDTH; x += 40) {
          context.beginPath()
          context.moveTo(x, y - 18)
          context.lineTo(x, y)
          context.stroke()
        }
      }

      context.fillStyle = '#6e6961'
      context.fillRect(0, ROAD_TOP, WORLD_WIDTH, WORLD_HEIGHT - ROAD_TOP)
      const roadTileColors = ['#7d786f', '#777269', '#858076', '#67635d']
      const roadTileWidth = 50
      const roadTileHeight = 18
      for (let row = 0; ROAD_TOP + row * roadTileHeight < WORLD_HEIGHT; row += 1) {
        const y = ROAD_TOP + row * roadTileHeight
        const offset = row % 2 === 0 ? 0 : roadTileWidth / 2
        for (let column = -1; column * roadTileWidth + offset < WORLD_WIDTH; column += 1) {
          const x = column * roadTileWidth + offset
          context.fillStyle = roadTileColors[(row * 3 + column * 7 + 28) % roadTileColors.length]
          context.fillRect(
            x + 1,
            y + 1,
            roadTileWidth - 2,
            Math.min(roadTileHeight - 2, WORLD_HEIGHT - y - 1),
          )
        }
      }

      context.strokeStyle = '#514b43'
      context.lineWidth = 8
      context.beginPath()
      context.moveTo(0, ROAD_TOP)
      context.lineTo(WORLD_WIDTH, ROAD_TOP)
      context.stroke()
      context.strokeStyle = '#d7b34d'
      context.lineWidth = 3
      context.beginPath()
      context.moveTo(0, ROAD_TOP)
      context.lineTo(WORLD_WIDTH, ROAD_TOP)
      context.stroke()
      context.stroke()

      const facades = [
        { x: 0, top: 100, width: 210, bottom: SIDEWALK_TOP, wall: '#e8c994', trim: '#f5e5c4', label: 'CASA DE LA UELA', style: 'grandma' as const },
        { x: 210, top: 145, width: 130, bottom: SIDEWALK_TOP, wall: '#c9aa63', trim: '#e3ca83', label: 'LA CAMARGA', style: 'camarga' as const },
        { x: 340, top: 65, width: 300, bottom: SIDEWALK_TOP, wall: '#d8d6d0', trim: '#f3eee2', label: 'Ajuntament de Riola', style: 'townhall' as const },
        { x: 640, top: 120, width: 160, bottom: SIDEWALK_TOP, wall: '#d8c6a1', trim: '#f5e8cc', label: 'MUSICAL', style: 'music' as const },
      ]
      for (const facade of facades) {
        if (facade.style === 'grandma') {
          const layout = getFacadeRenderLayout(grandmaFacade, facade, false, 8)
          if (layout) {
            drawLeftHouseExtension(facade, layout.visibleLeft + 8)
            drawFacadeAsset(grandmaFacade, layout)
          }
        } else if (facade.style === 'camarga') {
          const layout = getFacadeRenderLayout(camargaFacade, facade, true, 8)
          if (layout) drawFacadeAsset(camargaFacade, layout)
        } else if (facade.style === 'townhall') {
          const layout = getFacadeRenderLayout(townhallFacade, facade, true, 8)
          if (layout) drawFacadeAsset(townhallFacade, layout)
        } else {
          drawFacade(
            facade.x,
            facade.top,
            facade.width,
            facade.bottom,
            facade.wall,
            facade.trim,
            facade.label,
            facade.style,
          )
        }
      }

      const player = positionRef.current
      const gait = isMoving ? Math.sin(performance.now() / 160) : 0
      const bob = isMoving ? Math.abs(gait) * 1.5 : 0
      context.save()
      context.translate(player.x, player.y - bob)
      context.fillStyle = 'rgba(31, 41, 55, 0.22)'
      context.beginPath()
      context.ellipse(0, 17 + bob, 18, 7, 0, 0, Math.PI * 2)
      context.fill()

      context.fillStyle = character.pantsColor
      context.strokeStyle = '#26344f'
      context.lineWidth = 2
      context.beginPath()
      context.roundRect(-10, 7, 20, 9, 3)
      context.fill()
      context.stroke()

      for (const side of [-1, 1]) {
        context.save()
        context.translate(side * 5, 13)
        context.rotate(gait * side * 0.24)
        context.fillStyle = character.pantsColor
        context.beginPath()
        context.roundRect(-4, -2, 8, 13, 3)
        context.fill()
        context.stroke()
        context.fillStyle = '#4b4038'
        context.beginPath()
        context.roundRect(-5, 9, 10, 4, 2)
        context.fill()
        context.stroke()
        context.restore()
      }

      for (const side of [-1, 1]) {
        context.save()
        context.translate(side * 8, -7)
        context.rotate(-gait * side * 0.22)
        context.fillStyle = character.primaryColor
        context.beginPath()
        context.roundRect(-4, -4, 8, 18, 4)
        context.fill()
        context.strokeStyle = '#26344f'
        context.stroke()
        context.fillStyle = '#f1c59d'
        context.beginPath()
        context.arc(0, 14, 3, 0, Math.PI * 2)
        context.fill()
        context.stroke()
        context.restore()
      }

      context.fillStyle = character.primaryColor
      context.beginPath()
      context.roundRect(-10, -14, 20, 28, 6)
      context.fill()
      context.strokeStyle = '#26344f'
      context.stroke()

      if (
        character.outfitStyle === 'blue-stripes' ||
        character.outfitStyle === 'tan-stripes'
      ) {
        context.save()
        context.beginPath()
        context.roundRect(-9, -13, 18, 26, 5)
        context.clip()
        context.fillStyle = character.detailColor
        context.fillRect(-10, -6, 20, 4)
        context.fillRect(-10, 2, 20, 4)
        context.restore()
      } else if (character.outfitStyle === 'cardigan') {
        context.fillStyle = character.detailColor
        context.fillRect(-1, -11, 2, 23)
        for (const buttonY of [-7, -1, 5]) {
          context.beginPath()
          context.arc(2, buttonY, 1, 0, Math.PI * 2)
          context.fill()
        }
      }

      context.fillStyle = character.primaryColor
      context.beginPath()
      context.moveTo(-5, -14)
      context.lineTo(0, -10)
      context.lineTo(5, -14)
      context.lineTo(3, -8)
      context.lineTo(-3, -8)
      context.closePath()
      context.fill()
      context.stroke()

      if (portraitImage.complete) {
        context.save()
        context.beginPath()
        context.arc(0, -28, 22, 0, Math.PI * 2)
        context.clip()
        context.drawImage(portraitImage, -22, -50, 44, 44)
        context.restore()
      } else {
        context.fillStyle = '#f4c79a'
        context.beginPath()
        context.arc(0, -28, 21, 0, Math.PI * 2)
        context.fill()
        context.fillStyle = character.hairColor
        context.beginPath()
        context.arc(0, -34, 21, Math.PI, Math.PI * 2)
        context.fill()
      }
      context.restore()

      frameId = requestAnimationFrame(draw)
    }

    frameId = requestAnimationFrame(draw)

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'e'].includes(key)) {
        event.preventDefault()
        if (key !== 'e') keysRef.current.add(key)
        if (key === 'e' && canEnterRef.current) onEnterLocation(grandma.locationId)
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
      onPositionChange({ ...positionRef.current })
    }
  }, [character, onEnterLocation, onPositionChange])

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
      className="grid h-12 w-12 touch-none place-items-center rounded-2xl border border-emerald-800/20 bg-white/90 text-xl font-black text-emerald-950 shadow-md active:bg-emerald-100"
    >
      {direction === 'up' ? '▲' : direction === 'down' ? '▼' : direction === 'left' ? '◀' : '▶'}
    </button>
  )

  return (
    <main className="town-world-screen relative h-svh overflow-hidden">
      <header className="absolute left-3 right-3 top-3 z-10 flex items-start justify-between">
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-900/10 bg-[#fffaf0]/95 px-3 py-2 text-emerald-950 shadow-lg">
          <div
            className="h-8 w-8 rounded-full border-2 border-white"
            style={{ backgroundColor: character.primaryColor }}
          />
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-700">Pueblo</p>
            <strong className="text-sm">{character.name}</strong>
          </div>
        </div>
        <button
          type="button"
          onClick={onChangeCharacter}
          className="grid min-h-11 min-w-11 place-items-center rounded-2xl border border-emerald-900/10 bg-[#fffaf0]/95 text-emerald-950 shadow-lg"
          aria-label="Cambiar personaje"
        >
          <UserRound className="h-5 w-5" />
        </button>
      </header>

      <div className="absolute inset-0 flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={WORLD_WIDTH}
          height={WORLD_HEIGHT}
          className="block aspect-[4/3] max-h-full w-full max-w-[133.333svh] bg-[#86c16c] object-contain"
          aria-label="Mapa del pueblo"
        />
      </div>

      {canEnter && (
        <button
          type="button"
          onClick={() => onEnterLocation(LOCATIONS[0].id)}
          className="absolute bottom-28 left-1/2 z-20 flex min-h-12 -translate-x-1/2 items-center gap-2 rounded-2xl border-2 border-amber-100 bg-amber-500 px-5 font-black text-amber-950 shadow-xl active:scale-[0.98]"
        >
          <DoorOpen className="h-5 w-5" />
          {nearLabel} · E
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

      <div className="absolute bottom-5 right-4 z-20 flex items-center gap-2 rounded-2xl bg-emerald-950/75 px-3 py-2 text-xs font-bold text-white">
        <MapPin className="h-4 w-4" />
        WASD / flechas
      </div>
    </main>
  )
}
