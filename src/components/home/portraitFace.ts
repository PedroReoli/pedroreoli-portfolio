export type Point = { x: number; y: number }
export type Brush = CanvasRenderingContext2D
export const ease = (value: number) => {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

// Máscaras nas coordenadas do retrato de 960px. Mantêm os cílios e os reflexos da lente.
const eyes = [
  new Path2D('M329 345 Q354 320 384 339 Q360 350 329 345'),
  new Path2D('M478 329 Q501 303 535 322 Q510 334 478 329'),
]

export function look(ctx: Brush, picture: HTMLImageElement, direction: Point) {
  const x = direction.x * 4.2, y = direction.y * 1.7
  if (Math.abs(x) + Math.abs(y) < .08) return
  for (const lid of eyes) {
    ctx.save()
    ctx.clip(lid)
    ctx.drawImage(picture, x, y, 960, 960)
    ctx.restore()
  }
}

// A segunda pose fornece as pálpebras, o sorriso e a sobrancelha independentemente.
// Prepara as bordas suaves uma vez para não filtrar o retrato em cada quadro.
export function expressions(image: HTMLImageElement) {
  function patch(x: number, y: number, rx: number, ry: number) {
    const layer = document.createElement('canvas')
    layer.width = rx * 2
    layer.height = ry * 2
    const pen = layer.getContext('2d')!
    pen.drawImage(image, 280 - x + rx, 180 - y + ry)
    pen.scale(rx, ry)
    const fade = pen.createRadialGradient(1, 1, .65, 1, 1, 1)
    fade.addColorStop(0, 'black')
    fade.addColorStop(1, 'transparent')
    pen.globalCompositeOperation = 'destination-in'
    pen.fillStyle = fade
    pen.fillRect(0, 0, 2, 2)
    return (ctx: Brush, strength: number) => {
      if (strength <= 0) return
      ctx.globalAlpha = strength
      ctx.drawImage(layer, x - rx, y - ry)
      ctx.globalAlpha = 1
    }
  }
  return {
    left: patch(353, 340, 47, 30),
    right: patch(506, 324, 56, 31),
    brow: patch(506, 250, 77, 34),
    smile: patch(449, 470, 130, 62),
  }
}
