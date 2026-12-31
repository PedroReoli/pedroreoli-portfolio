import { ease, expressions, look } from './portraitFace'
import { adjustGlasses, catchPointer } from './portraitHand'

type Gesture = 'catch' | 'glasses' | 'wink' | 'blink' | 'nod' | 'idle'
const duration = { catch: 1430, glasses: 860, wink: 730, blink: 202, nod: 550, idle: 1400 }
const center = { x: 433, y: 329 }
const neutral = { x: 0, y: 0 }

export function followPointer(canvas: HTMLCanvasElement, picture: HTMLImageElement) {
  const context = canvas.getContext('2d')
  const section = canvas.closest<HTMLElement>('.hero')
  if (!context || !section) return
  const ctx = context, hero = section
  const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  const hand = new Image(), expression = new Image()
  let face: ReturnType<typeof expressions> | undefined
  let fullFrame = false
  let ready = false, visible = false, visited = false, armed = true, repeat = false
  let start = 0, frame = 0, timeout = 0, cooldown = 0, idle = 0, settle = 0
  let gesture: Gesture | undefined
  let pointer = center, contact = center, direction = neutral, target = neutral
  const enter = performance.now() + 1700
  const active = () => visible && !document.hidden && motion.matches
  const restore = () => {
    ctx.clearRect(0, 0, 960, 960)
    ctx.drawImage(picture, 0, 0, 960, 960)
  }
  const reset = () => {
    cancelAnimationFrame(frame)
    clearTimeout(timeout)
    clearTimeout(settle)
    clearTimeout(idle)
    frame = 0
    gesture = undefined
    target = direction = neutral
    hero.removeAttribute('data-caught')
    canvas.style.removeProperty('rotate')
    canvas.style.removeProperty('scale')
    restore()
  }
  function wake() {
    if (!frame && active()) frame = requestAnimationFrame(draw)
  }
  function play(next: Gesture) {
    if (!active()) return
    clearTimeout(timeout)
    start = performance.now()
    gesture = next
    if (next === 'catch') {
      armed = false
      contact = pointer
      cooldown = start + 3500
      timeout = window.setTimeout(reset, 1600)
    }
    wake()
  }
  function scheduleIdle() {
    clearTimeout(idle)
    if (!active()) return
    idle = window.setTimeout(() => {
      if (!gesture && face) play(Math.random() < .28 ? 'idle' : 'blink')
      scheduleIdle()
    }, 4300 + Math.random() * 4500)
  }
  function draw(now: number) {
    frame = 0
    if (!active()) return
    const ms = Math.max(0, now - start)
    if (gesture && ms >= duration[gesture]) {
      if (gesture === 'catch') repeat = !repeat
      gesture = undefined
      clearTimeout(timeout)
    }
    const catching = gesture === 'catch'
    const wink = gesture === 'wink'
    const glance = gesture === 'idle'
    const smile = catching ? ease((ms - 390) / 230) - ease((ms - 1020) / 390)
      : wink ? Math.sin(Math.PI * ms / duration.wink) : 0
    const blinkTime = glance ? ms - 800 : wink ? (ms - 95) / 1.6 : ms
    const blink = wink || glance || gesture === 'blink'
      ? ease(blinkTime / 72) - ease((blinkTime - 98) / 103) : 0
    const aim = glance ? { x: -.45 * Math.sin(ms * Math.PI / duration.idle), y: .16 }
      : catching ? { x: .46 * smile, y: .52 * smile } : target
    const moving = Math.hypot(aim.x - direction.x, aim.y - direction.y) > .012
    direction = moving ? { x: direction.x + (aim.x - direction.x) * .24, y: direction.y + (aim.y - direction.y) * .24 } : aim
    const breath = glance ? Math.sin(ms / duration.idle * Math.PI) * .006 : 0
    const nod = gesture === 'nod' ? Math.sin(ms / duration.nod * Math.PI) : 0
    canvas.style.rotate = (direction.x * 1.45 - smile * 1.3 + nod * 1.5) + 'deg'
    canvas.style.scale = String(1 + breath - .018 * nod - .013 * Math.max(0, -direction.y))
    // No acompanhamento normal, atualiza somente a área dos olhos.
    if (gesture || fullFrame) restore()
    else {
      const ratio = picture.naturalWidth / 960
      ctx.drawImage(picture, 320 * ratio, 300 * ratio, 230 * ratio, 60 * ratio, 320, 300, 230, 60)
    }
    fullFrame = Boolean(gesture)
    look(ctx, picture, direction)
    if (face) {
      face.left(ctx, blink)
      face.right(ctx, wink ? 0 : blink)
      face.smile(ctx, smile)
      face.brow(ctx, catching ? ease(ms / 200) - ease((ms - 420) / 300) : smile)
    }
    if (gesture === 'glasses') adjustGlasses(ctx, hand, ms)
    const caught = catching && catchPointer(ctx, hand, contact, pointer, ms, repeat)
    hero.toggleAttribute('data-caught', caught)
    if (gesture || moving) wake()
  }
  function locate(event: MouseEvent) {
    const rect = canvas.getBoundingClientRect()
    return { x: (event.clientX - rect.left) * 960 / rect.width, y: (event.clientY - rect.top) * 960 / rect.height }
  }
  function move(event: PointerEvent) {
    if (!active() || event.pointerType !== 'mouse' || event.buttons) return
    if (!(event.target instanceof Element) || !hero.contains(event.target) || event.target.closest('button,a,dialog,input')) {
      if (gesture === 'catch' || gesture === 'glasses') reset()
      if (target !== neutral) { target = neutral; wake() }
      armed = true
      return
    }
    pointer = locate(event)
    const dx = pointer.x - center.x, dy = pointer.y - center.y
    const distance = Math.hypot(pointer.x - 439, pointer.y - 379)
    if (distance > 285) {
      if (gesture === 'catch') reset()
      armed = true
    }
    const length = Math.hypot(dx, dy, 420)
    target = { x: dx / length, y: dy / length }
    const now = performance.now()
    if (gesture === 'catch' && now - start < 370) contact = pointer
    if (armed && ready && now > enter && now > cooldown && gesture !== 'glasses') {
      if (Math.hypot(pointer.x - 573, pointer.y - 303) < 36) {
        play('glasses')
        cooldown = now + 1500
      } else if (distance < 162) play('catch')
    }
    clearTimeout(settle)
    settle = window.setTimeout(() => { target = neutral; wake() }, 1500)
    scheduleIdle()
    wake()
  }
  ctx.save()
  ctx.scale(canvas.width / 960, canvas.height / 960)
  const configure = () => {
    reset()
    if (!active()) return
    if (!hand.src) {
      hand.src = '/images/hand.webp'
      hand.decode().then(() => { ready = true }).catch(() => {})
      expression.src = '/images/expression.webp'
      expression.decode().then(() => { face = expressions(expression) }).catch(() => {})
    }
    if (visited && performance.now() > enter) play('nod')
    visited = true
    scheduleIdle()
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    configure()
  })
  observer.observe(canvas)
  const events = new AbortController()
  const options = { signal: events.signal, passive: true }
  motion.addEventListener('change', configure, options)
  window.addEventListener('pointermove', move, options)
  hero.addEventListener('click', event => {
    if (!active() || !face || !event.detail || !(event.target instanceof Element) || event.target.closest('a,button')) return
    scheduleIdle()
    const p = locate(event)
    if (Math.hypot(p.x - 458, p.y - 357) < 248) play('wink')
  }, options)
  window.addEventListener('scroll', () => {
    if (!active()) return
    if (gesture === 'catch' || gesture === 'glasses') reset()
    scheduleIdle()
    target = { x: 0, y: Math.min(.72, scrollY / 320) }
    wake()
  }, options)
  for (const type of ['blur', 'resize', 'pointerdown', 'pointercancel', 'keydown', 'pagehide']) {
    window.addEventListener(type, reset, options)
  }
  window.addEventListener('focus', scheduleIdle, options)
  document.addEventListener('visibilitychange', configure, options)
  document.documentElement.addEventListener('pointerleave', reset, options)
  return () => {
    observer.disconnect()
    events.abort()
    reset()
    ctx.restore()
  }
}
