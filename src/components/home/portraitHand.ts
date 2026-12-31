import { ease, type Brush, type Point } from './portraitFace'

const palm = new Path2D(`M319 116 L403 79 Q418 69 445 80 L631 193 Q681 218 663 297
L653 332 L684 524 Q695 573 768 633 L1254 1090 V1254 H905 L673 859 L501 686
Q355 594 312 493 L136 299 Q111 268 136 237 L197 238 Q278 274 316 309
Q344 218 363 202 L298 197 Z`)
const indexFinger = new Path2D(`M136 237 Q121 222 159 195 L235 133 Q252 117 319 116
L370 117 L365 202 L278 201 Q239 225 197 238 Z`)
const arrow = new Path2D('M0 0 L2 45 L13 34 L23 54 L33 49 L23 30 L40 29 Z')
const mix = (a: Point, b: Point, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })

function drawHand(ctx: Brush, hand: HTMLImageElement, fingers: Point, open: number, scale: number) {
  ctx.save()
  ctx.translate(fingers.x, fingers.y)
  ctx.rotate(Math.atan2(955 - fingers.y, 926 - fingers.x) - .86)
  ctx.scale(scale, scale)
  ctx.translate(-146, -238)
  ctx.save()
  ctx.clip(palm)
  ctx.drawImage(hand, 0, 0, 1254, 1254)
  ctx.restore()
  // Flexão do indicador ao redor da articulação, com o polegar fixo na palma.
  ctx.translate(331, 157)
  ctx.rotate(open * .23)
  ctx.translate(-331, -157)
  ctx.clip(indexFinger)
  ctx.drawImage(hand, 0, 0, 1254, 1254)
  ctx.restore()
}

function launch(ctx: Brush, tip: Point, flight: number, tilt: number) {
  ctx.save()
  ctx.translate(tip.x, tip.y)
  if (flight > 0) {
    ctx.fillStyle = '#ffdc6b'
    ctx.globalAlpha = Math.sin(flight * Math.PI)
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4, radius = 18 + (40 + i * 7) * flight
      ctx.beginPath()
      ctx.arc(Math.cos(a) * radius, Math.sin(a) * radius, 2 + i % 3, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }
  ctx.rotate(tilt * (1 - flight))
  ctx.scale(1 - flight * .28, 1 - flight * .28)
  ctx.strokeStyle = '#120e09'
  ctx.lineWidth = 5
  ctx.lineJoin = 'round'
  ctx.stroke(arrow)
  ctx.fillStyle = 'white'
  ctx.fill(arrow)
  ctx.restore()
}

const rest = { x: 904, y: 864 }
export function adjustGlasses(ctx: Brush, hand: HTMLImageElement, ms: number) {
  const reach = ease(ms / 325) - ease((ms - 505) / 355)
  drawHand(ctx, hand, mix(rest, { x: 567, y: 306 - 12 * ease((ms - 325) / 160) }, reach), .64, .47)
}

export function catchPointer(ctx: Brush, hand: HTMLImageElement, contact: Point, pointer: Point, ms: number, repeat: boolean) {
  const pull = ease((ms - 400) / 320)
  const flick = ease((ms - 830) / 178)
  const flight = ease((ms - 970) / 370)
  const grip = { x: contact.x + 28, y: contact.y + 28 }
  const pinch = mix(mix(grip, { x: 620, y: 542 }, pull), { x: repeat ? 466 : 540, y: 395 }, flick)
  const fingers = mix(mix(rest, pinch, ease((ms - 80) / 278)), rest, ease((ms - 1020) / 408))
  const caught = ms >= 380 && ms < 1340
  if (caught) {
    const tip = mix({ x: pinch.x - 28, y: pinch.y - 28 }, pointer, flight)
    tip.y -= (repeat ? 195 : 150) * 4 * flight * (1 - flight)
    tip.x += (repeat ? -84 : 54) * Math.sin(Math.PI * flight)
    launch(ctx, tip, flight, -.18 * pull)
  }
  const open = 1 - ease((ms - 307) / 82) + ease((ms - 938) / 92)
  drawHand(ctx, hand, fingers, open, .52 + .035 * pull)
  return caught
}
