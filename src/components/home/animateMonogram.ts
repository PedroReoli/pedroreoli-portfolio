import { Euler, Matrix4, Vector3 } from 'three'
import { monogram } from '@/components/common/monogram'

function sampleFace(context: CanvasRenderingContext2D, step: number) {
  const shape = new Path2D(monogram)
  const particles: Vector3[] = []
  for (let y = 25; y < 82; y += step) {
    for (let x = 9; x < 92; x += step) {
      if (context.isPointInPath(shape, x, y, 'evenodd')) {
        particles.push(new Vector3(x - 50 - (y - 53) * .105, y - 53, Math.random() * 2 - 1))
      }
    }
  }
  return particles
}

// A projeção ortográfica permite desenhar a extrusão em SVG e as partículas em
// Canvas sem carregar o renderer WebGL ou criar um contexto de GPU permanente.
export function animateMonogram(host: HTMLElement) {
  const canvas = host.querySelector('canvas')!
  const volume = host.querySelector<SVGGElement>('[data-volume]')!
  const context = canvas.getContext('2d')
  if (!context) return
  const original = volume.getAttribute('transform')!
  const turn = new Euler()
  const rotation = new Matrix4()
  const point = new Vector3()
  const narrow = host.clientWidth < 500
  const face = sampleFace(context, narrow ? 2.8 : 1.6)
  const count = narrow ? 260 : 860
  const dust = Array.from({ length: count }, () => {
    const radius = 44 + Math.random() ** 1.8 * 38
    const angle = Math.random() * Math.PI * 2
    return new Vector3(radius * Math.cos(angle), radius * Math.sin(angle), (Math.random() - .5) * 58)
  })
  // Após a entrada, só redesenha durante interação ou mudança de tamanho.
  let until = performance.now() + 4200
  let t = 0
  const wake = () => {
    until = Math.max(until, performance.now() + 1100)
    if (!frame) frame = requestAnimationFrame(draw)
  }
  const resize = new ResizeObserver(([entry]) => {
    const size = Math.min(1050, Math.round(entry.contentRect.width * Math.min(1.5, devicePixelRatio)))
    canvas.width = canvas.height = size
    context.setTransform(size / 140, 0, 0, size / 140, size / 2, size / 2)
    wake()
  })
  resize.observe(host)
  let pointerX = 0, pointerY = 0
  let x = 0, y = 0, frame = 0, last = 0
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    pointerX = event.clientX / innerWidth - .5
    pointerY = event.clientY / innerHeight - .5
    wake()
  }
  const draw = (time: number) => {
    frame = time < until ? requestAnimationFrame(draw) : 0
    if (time - last < (narrow ? 48 : 30)) return
    t += Math.min(60, time - last) * .001
    last = time
    const exit = Math.min(1, Math.max(0, scrollY / innerHeight))
    x += (pointerX - x) * .09
    y += (pointerY - y) * .09
    turn.set(-.31 - y * .56 + Math.sin(t * .7) * .06, .39 + x * .57 + exit * .42, -.18 + Math.sin(t * .47) * .045, 'ZYX')
    const m = rotation.makeRotationFromEuler(turn).elements
    volume.setAttribute('transform', `matrix(${m[0]} ${m[1]} ${m[4]} ${m[5]} 0 ${Math.sin(t * .87) * 1.5})`)

    context.clearRect(-70, -70, 140, 140)
    // Durante a saída, o contorno da face acompanha a rotação antes de se dispersar.
    const burst = Math.max(0, Math.min(1, (exit - .08) * 2.15))
    volume.style.opacity = String(1 - burst)
    if (burst > 0) {
      context.fillStyle = '#ffcf29'
      context.globalAlpha = Math.sin(burst * 2.9)
      const size = narrow ? 1 : .72
      for (const part of face) {
        const spread = burst * (part.z + 1)
        point.set(part.x * (1 + spread * .3) + 3, part.y - 4 + spread * 19, part.z * burst * 38)
        point.applyMatrix4(rotation)
        context.fillRect(point.x, point.y, size, size)
      }
    }
    context.fillStyle = '#ffe29a'
    rotation.makeRotationFromEuler(turn.set(y * .8, x * .8, t * .038))
    for (const particle of dust) {
      point.copy(particle).applyMatrix4(rotation)
      const scale = 1 + point.z * .003 + exit * .35
      const size = (.25 + point.z * .003) * scale
      context.globalAlpha = Math.max(.08, Math.min(1, .53 + point.z * .014))
      context.fillRect(point.x * scale, point.y * scale, size, size)
    }
  }
  window.addEventListener('pointermove', move, { passive: true })
  window.addEventListener('scroll', wake, { passive: true })
  frame = requestAnimationFrame(draw)
  return () => {
    cancelAnimationFrame(frame)
    resize.disconnect()
    context.clearRect(-70, -70, 140, 140)
    volume.style.removeProperty('opacity')
    volume.setAttribute('transform', original)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('scroll', wake)
  }
}
