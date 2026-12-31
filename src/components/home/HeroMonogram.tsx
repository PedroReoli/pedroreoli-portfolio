import { useEffect, useRef, useState } from 'react'
import { monogram } from '@/components/common/monogram'

function loadPortrait(canvas: HTMLCanvasElement) {
  const image = new Image()
  image.decoding = 'async'
  image.fetchPriority = 'low'
  image.src = innerWidth < 761 ? '/images/pedro-render-480.webp' : '/images/pedro-render-960.webp'
  return image.decode().then(() => {
    const side = image.naturalHeight
    canvas.width = canvas.height = side
    const context = canvas.getContext('2d')
    if (!context) return null
    context.drawImage(image, 0, 0)
    return image
  }).catch(() => null)
}

export function HeroMonogram() {
  const art = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [photo, setPhoto] = useState(false)

  useEffect(() => {
    const layer = canvas.current
    if (!layer || !window.CanvasRenderingContext2D) return
    let cancelled = false
    let stop: (() => void) | undefined
    const timer = window.setTimeout(async () => {
      const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      if (connection?.saveData) return
      const image = await loadPortrait(layer)
      if (!image || cancelled) return
      setPhoto(true)
      if (typeof IntersectionObserver === 'undefined' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
      try {
        const { followPointer } = await import('./portraitMotion')
        if (!cancelled) stop = followPointer(layer, image)
      } catch {
        // O retrato continua visível se a camada interativa não estiver disponível.
      }
    }, 180)
    return () => { cancelled = true; clearTimeout(timer); stop?.() }
  }, [])

  useEffect(() => {
    const host = art.current
    if (!host || typeof ResizeObserver === 'undefined' || typeof IntersectionObserver === 'undefined') return
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (connection?.saveData) return
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    let stop: (() => void) | undefined
    let timer: number
    let generation = 0
    let visible = false
    const sync = () => {
      const id = ++generation
      clearTimeout(timer)
      stop?.()
      stop = undefined
      if (!visible || document.hidden || !motion.matches) return
      timer = window.setTimeout(async () => {
        try {
          const { animateMonogram } = await import('./animateMonogram')
          if (id === generation) stop = animateMonogram(host)
        } catch {
          // A assinatura vetorial é completa mesmo offline ou sem Canvas.
        }
      }, 120)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    const updateMotion = () => {
      if (motion.matches) observer.observe(host)
      else {
        observer.disconnect()
        visible = false
        sync()
      }
    }
    updateMotion()
    motion.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', sync)
    return () => {
      visible = false
      sync()
      observer.disconnect()
      motion.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  return (
    <div className="hero__background" ref={art} data-portrait={photo || undefined}>
      <canvas className="hero-dust" aria-hidden="true" />
      <svg className="hero-sculpture" aria-hidden="true" viewBox="-70 -70 140 140" focusable="false">
        <defs>
          <path id="signature" fillRule="evenodd" d={monogram} transform="skewX(-6) translate(-50 -53)" />
          <linearGradient id="gold-face" x1="12%" y1="0" x2="75%" y2="100%">
            <stop stopColor="#fff5ae" />
            <stop offset=".2" stopColor="#ffdb3e" />
            <stop offset=".52" stopColor="#ffbf00" />
            <stop offset=".86" stopColor="#ffe263" />
            <stop offset="1" stopColor="#ffa600" />
          </linearGradient>
          <linearGradient id="gold-edge" x1="0" y1=".4" x2=".94" y2=".85">
            <stop stopColor="#ffcd21" /><stop offset=".19" stopColor="#432108" />
            <stop offset=".37" stopColor="#e6950b" /><stop offset=".61" stopColor="#4d2a0e" />
            <stop offset=".84" stopColor="#b86800" /><stop offset="1" stopColor="#ffce50" />
          </linearGradient>
          <pattern id="gold-hatch" width=".6" height=".6" patternUnits="userSpaceOnUse">
            <path d="M0 0H.6" stroke="#fff7c2" strokeOpacity=".23" strokeWidth=".15" />
          </pattern>
          <linearGradient id="wire">
            <stop stopColor="#e6b13c" stopOpacity=".02" /><stop offset=".56" stopColor="#ffe79e" stopOpacity=".7" />
            <stop offset="1" stopColor="#fed660" stopOpacity=".12" />
          </linearGradient>
        </defs>
        <g fill="none" strokeWidth=".18" stroke="url(#wire)">
          <circle r="55" strokeDasharray=".24 1" />
          <circle r="60" strokeOpacity=".35" />
          <ellipse rx="75" ry="37" transform="rotate(-36)" />
          <ellipse rx="75" ry="34" transform="rotate(-36)" strokeOpacity=".4" />
          <ellipse rx="44" ry="72" transform="rotate(-46)" />
          <path d="M-63 -41h3m-1.5 -1.5v3M59 41h3m-1.5 -1.5v3" stroke="#ffe698" />
        </g>
        <g fill="#ffda54">
          <circle cx="0" cy="-55" r=".7" /><circle cx="-55" cy="0" r=".5" />
          <circle cx="55" cy="0" r=".5" /><circle cx="0" cy="55" r=".7" />
        </g>
        <g className="hero-mark">
        <g data-volume="" transform="matrix(.92 -.19 .11 .95 0 0)">
          {Array.from({ length: 17 }, (_, i) => (
            <use key={i} href="#signature" x={i * .36 - 3} y={4 - i * .5}
              fill={i % 4 === 0 ? '#442607' : 'url(#gold-edge)'} stroke="url(#gold-edge)" strokeWidth=".24" />
          ))}
          <g transform="translate(2.76 -4)">
            <use href="#signature" fill="url(#gold-face)" stroke="#fff1a0" strokeWidth=".28" />
            <use href="#signature" fill="url(#gold-hatch)" />
          </g>
        </g>
        </g>
      </svg>
      <div className="portrait-sun" aria-hidden="true" />
      <canvas ref={canvas} className="hero-portrait" aria-hidden="true" />
    </div>
  )
}
