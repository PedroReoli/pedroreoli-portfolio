type Point = { x: number; y: number }
type Brush = CanvasRenderingContext2D

// Coordenadas da foto aprovada, no espaço de 960 × 960. A pálpebra fica fixa.
const eyes = [
  { x: 358, y: 337, lid: new Path2D('M328 346 Q350 320 385 339 Q364 351 328 346') },
  { x: 508, y: 320, lid: new Path2D('M477 330 Q500 303 536 322 Q513 334 477 330') },
]

function gaze(ctx: Brush, picture: HTMLImageElement, target: Point) {
  const dx = target.x - 433, dy = target.y - 329
  const distance = Math.hypot(dx, dy, 220)
  const ratio = picture.naturalWidth / 960
  for (const eye of eyes) {
    ctx.save()
    ctx.clip(eye.lid)
    const gradient = ctx.createRadialGradient(eye.x, eye.y + 7, 1, eye.x, eye.y + 7, 32)
    gradient.addColorStop(0, '#e8c5ad')
    gradient.addColorStop(.64, '#b28c79')
    gradient.addColorStop(1, '#603831')
    ctx.fillStyle = gradient
    ctx.fillRect(eye.x - 32, eye.y - 16, 64, 32)
    ctx.translate(eye.x + 11 * dx / distance, eye.y + 5 * dy / distance)
    ctx.beginPath()
    ctx.arc(0, 0, 14, 0, 2 * Math.PI)
    ctx.clip()
    ctx.drawImage(picture, (eye.x - 15) * ratio, (eye.y - 15) * ratio, 30 * ratio, 30 * ratio, -15, -15, 30, 30)
    ctx.restore()
  }
}

const silhouette = new Path2D(`M136 237 Q121 222 159 195 L235 133 Q252 117 319 116
L403 79 Q418 69 445 80 L631 193 Q681 218 663 297 L653 332 L684 524
Q695 573 768 633 L1254 1090 V1254 H905 L673 859 L501 686
Q355 594 312 493 L136 299 Q111 268 136 237 Z
M197 238 Q239 225 278 201 L363 202 Q344 218 316 309 Q278 274 197 238 Z`)
const arrow = new Path2D('M0 0 L2 45 L13 34 L23 54 L33 49 L23 30 L40 29 Z')
const ease = (value: number) => {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}
const mix = (a: Point, b: Point, t: number) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })

function catchPointer(ctx: Brush, picture: HTMLImageElement, hand: HTMLImageElement, contact: Point, pointer: Point, ms: number) {
  const rest = { x: 882, y: 816 }
  const pull = ease((ms - 240) / 285)
  const flick = ease((ms - 610) / 155)
  const flight = ease((ms - 710) / 330)
  const grip = { x: contact.x + 33, y: contact.y + 32 }
  const pinch = mix(mix(grip, { x: 630, y: 555 }, pull), { x: 568, y: 398 }, flick)
  const fingers = mix(mix(rest, pinch, ease(ms / 240)), rest, ease((ms - 800) / 385))
  const caught = ms >= 240 && ms < 1040
  if (caught) {
    const tip = mix({ x: pinch.x - 33, y: pinch.y - 32 }, pointer, flight)
    tip.y -= 156 * Math.sin(Math.PI * flight)
    gaze(ctx, picture, tip)
    ctx.save()
    ctx.translate(tip.x, tip.y)
    ctx.rotate(-.38 * pull * (1 - flight))
    ctx.scale(1 - flight * .28, 1 - flight * .28)
    ctx.strokeStyle = '#120e09'
    ctx.lineWidth = 5
    ctx.lineJoin = 'round'
    ctx.stroke(arrow)
    ctx.fillStyle = 'white'
    ctx.fill(arrow)
    ctx.restore()
  } else gaze(ctx, picture, pointer)
  // O cotovelo guia a rotação. A ponta dos dedos é o pivô do lançamento.
  ctx.save()
  ctx.translate(fingers.x, fingers.y)
  ctx.rotate(Math.atan2(955 - fingers.y, 926 - fingers.x) - .86)
  const scale = .55 + .06 * pull
  ctx.scale(scale, scale)
  ctx.translate(-146, -238)
  ctx.clip(silhouette, 'evenodd')
  ctx.drawImage(hand, 0, 0, 1254, 1254)
  ctx.restore()
  return caught
}

export function followPointer(canvas: HTMLCanvasElement, picture: HTMLImageElement) {
  const ctx = canvas.getContext('2d')
  const hero = canvas.closest<HTMLElement>('.hero')
  if (!ctx || !hero) return
  const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  const hand = new Image()
  let ready = false, painted = false
  let start = 0, frame = 0, timeout = 0, cooldown = 0
  let armed = true
  let pointer = { x: 433, y: 329 }, contact = pointer
  const enter = performance.now() + 1700
  const restore = () => {
    ctx.clearRect(0, 0, 960, 960)
    ctx.drawImage(picture, 0, 0, 960, 960)
  }
  const reset = () => {
    cancelAnimationFrame(frame)
    clearTimeout(timeout)
    frame = start = 0
    hero.removeAttribute('data-caught')
    if (painted) restore()
    painted = false
  }
  const draw = (now: number) => {
    frame = 0
    painted = true
    if (!start) {
      gaze(ctx, picture, pointer)
      return
    }
    restore()
    if (now - start >= 1185) {
      gaze(ctx, picture, pointer)
      hero.removeAttribute('data-caught')
      clearTimeout(timeout)
      start = 0
      return
    }
    hero.toggleAttribute('data-caught', catchPointer(ctx, picture, hand, contact, pointer, now - start))
    frame = requestAnimationFrame(draw)
  }
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || event.buttons || !motion.matches || !(event.target instanceof Element)
      || !hero.contains(event.target) || event.target.closest('button,a,dialog,input')) {
      if (frame || start || painted) reset()
      armed = true
      return
    }
    const rect = canvas.getBoundingClientRect()
    if (!rect.width) return
    pointer = { x: (event.clientX - rect.left) * 960 / rect.width, y: (event.clientY - rect.top) * 960 / rect.height }
    const distance = Math.hypot(pointer.x - 439, pointer.y - 379)
    if (distance > 285) {
      if (start) reset()
      armed = true
    }
    const now = performance.now()
    if (start && now - start < 240) contact = pointer
    if (!start && armed && ready && distance < 165 && now > enter && now > cooldown) {
      start = now
      contact = pointer
      armed = false
      cooldown = now + 3400
      timeout = window.setTimeout(reset, 1350)
    }
    if (!frame) frame = requestAnimationFrame(draw)
  }
  ctx.save()
  ctx.scale(canvas.width / 960, canvas.height / 960)
  const configure = () => {
    reset()
    if (motion.matches && !hand.src) {
      hand.src = '/images/hand.webp'
      hand.decode().then(() => { ready = true }).catch(() => { /* O olhar funciona sem a mão. */ })
    }
  }
  configure()
  const events = new AbortController()
  const options = { signal: events.signal, passive: true }
  motion.addEventListener('change', configure, options)
  window.addEventListener('pointermove', move, options)
  for (const type of ['blur', 'scroll', 'resize', 'pointerdown', 'pointercancel', 'keydown', 'pagehide']) {
    window.addEventListener(type, reset, options)
  }
  document.addEventListener('visibilitychange', reset, options)
  document.documentElement.addEventListener('pointerleave', reset, options)
  return () => {
    events.abort()
    reset()
    ctx.restore()
  }
}
