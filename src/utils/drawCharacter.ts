import type { CharacterDefinition } from '../types/world'

export type CharacterSprite = Pick<
  CharacterDefinition,
  'primaryColor' | 'pantsColor' | 'detailColor' | 'hairColor' | 'outfitStyle'
>

const HEAD_RADIUS = 27

export function drawCharacter(
  context: CanvasRenderingContext2D,
  character: CharacterSprite,
  portraitImage: HTMLImageElement,
  x: number,
  y: number,
  gait = 0,
  scale = 1,
) {
  const bob = Math.abs(gait) * 1.5
  context.save()
  context.translate(x, y - bob * scale)
  context.scale(scale, scale)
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

  if (portraitImage.complete && portraitImage.naturalWidth > 0) {
    context.save()
    context.beginPath()
    context.arc(0, -29, HEAD_RADIUS, 0, Math.PI * 2)
    context.clip()
    context.drawImage(
      portraitImage,
      -HEAD_RADIUS,
      -29 - HEAD_RADIUS,
      HEAD_RADIUS * 2,
      HEAD_RADIUS * 2,
    )
    context.restore()
  } else {
    context.fillStyle = '#f4c79a'
    context.beginPath()
    context.arc(0, -29, HEAD_RADIUS, 0, Math.PI * 2)
    context.fill()
    context.fillStyle = character.hairColor
    context.beginPath()
    context.arc(0, -37, HEAD_RADIUS, Math.PI, Math.PI * 2)
    context.fill()
  }
  context.restore()
}
