import { RefreshCw } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { useEffect, useRef, useState } from 'react'
import { monogram } from '@/components/common/monogram'

export function HeroMonogram() {
  const { language } = useLanguage()
  const art = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [portrait, setPortrait] = useState(false)
  const [ready, setReady] = useState(false)
  const manual = useRef(false)

  useEffect(() => {
    const layer = canvas.current
    if (!layer || !window.CanvasRenderingContext2D) return
    const image = new Image()
    image.decoding = 'async'
    image.fetchPriority = 'low'
    image.onload = () => {
      const ctx = layer.getContext('2d')
      if (!ctx) return
      const side = image.naturalHeight
      layer.width = layer.height = side
      ctx.drawImage(image, (image.naturalWidth - side) / 2, 0, side, side, 0, 0, side, side)
      setReady(true)
    }
    image.src = innerWidth < 761 ? '/images/hero-bg-800.webp' : '/images/hero-bg-1200.webp'
    return () => { image.onload = null }
  }, [])

  useEffect(() => {
    if (!ready || manual.current) return
    const timer = window.setTimeout(() => {
      if (!manual.current && !art.current?.matches(":focus-within") && !document.hidden && scrollY < innerHeight * .2 &&
          matchMedia('(prefers-reduced-motion: no-preference)').matches) setPortrait(true)
    }, 3500)
    return () => clearTimeout(timer)
  }, [ready])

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
    <div className="hero__background" ref={art} data-portrait={portrait}>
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
      <canvas ref={canvas} className="hero-portrait" aria-hidden="true" />
      {ready && <button className="hero-flip" type="button" onClick={() => {
        manual.current = true
        setPortrait(value => !value)
      }}>
        <span><RefreshCw size={15} aria-hidden="true"/>
          {portrait ? (language === 'pt' ? 'Ver monograma' : 'Show monogram') : (language === 'pt' ? 'Ver foto' : 'Show photo')}
        </span>
      </button>}
    </div>
  )
}
