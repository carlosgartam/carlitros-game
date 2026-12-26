function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
) {
  const lines: string[] = []
  let line = ''

  text.split(/\s+/).forEach((word) => {
    const candidate = line ? `${line} ${word}` : word
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  })

  if (line) lines.push(line)
  return lines
}

export function drawSpeechBubble(
  context: CanvasRenderingContext2D,
  x: number,
  characterY: number,
  text: string,
  viewportWidth: number,
) {
  const fontSize = Math.max(13, Math.min(18, viewportWidth * 0.04))
  const maxBubbleWidth = Math.max(140, Math.min(360, viewportWidth - 24))
  const paddingX = 14
  const paddingY = 10
  const lineHeight = fontSize * 1.35

  context.save()
  context.font = `600 ${fontSize}px system-ui`
  const lines = wrapText(context, text, maxBubbleWidth - paddingX * 2)
  const textWidth = Math.max(...lines.map((line) => context.measureText(line).width))
  const bubbleWidth = Math.min(
    maxBubbleWidth,
    Math.max(140, textWidth + paddingX * 2),
  )
  const bubbleHeight = lines.length * lineHeight + paddingY * 2
  const left = Math.max(
    12,
    Math.min(viewportWidth - bubbleWidth - 12, x - bubbleWidth / 2),
  )
  const top = Math.max(88, characterY - 56 - bubbleHeight)
  const bottom = top + bubbleHeight
  const tailX = Math.max(left + 18, Math.min(left + bubbleWidth - 18, x))

  context.fillStyle = '#fffaf0'
  context.strokeStyle = '#26344f'
  context.lineWidth = 2
  context.beginPath()
  context.moveTo(tailX - 8, bottom - 2)
  context.lineTo(tailX, bottom + 9)
  context.lineTo(tailX + 8, bottom - 2)
  context.closePath()
  context.fill()
  context.stroke()

  context.beginPath()
  context.roundRect(left, top, bubbleWidth, bubbleHeight, 14)
  context.fill()
  context.stroke()

  context.fillStyle = '#26344f'
  context.textBaseline = 'top'
  lines.forEach((line, index) => {
    context.fillText(
      line,
      left + paddingX,
      top + paddingY + index * lineHeight,
    )
  })
  context.restore()
}
