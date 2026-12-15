import { useEffect, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'

export function ContextCursor() {
  const cursor = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ring = cursor.current
    if (!ring) return
    const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    let magnet: HTMLElement | null = null
    let portrait: HTMLElement | null = null
    const clearLight = () => {
      portrait?.style.removeProperty('--light-x')
      portrait?.style.removeProperty('--light-y')
    }
    const reset = () => {
      clearLight()
      ring.hidden = true
      magnet?.style.removeProperty('translate')
      portrait?.style.removeProperty('--px')
      portrait?.style.removeProperty('--py')
      magnet = portrait = null
    }
    const move = (event: PointerEvent) => {
      if (!enabled.matches || event.pointerType !== 'mouse' || !(event.target instanceof Element)) return
      const { clientX: x, clientY: y, target } = event
      const control = target.closest<HTMLElement>('a,button,summary')
      ring.hidden = false
      ring.dataset.mode = control?.matches('a[target="_blank"],.home-project > a,.contact-section__headline')
        ? 'link' : control ? 'control' : 'idle'
      ring.style.transform = `translate3d(${x}px,${y}px,0)`
      const next = control?.matches('.hero__actions-group a,.header-contact') ? control : null
      if (magnet !== next) magnet?.style.removeProperty('translate')
      magnet = next
      if (magnet) {
        const box = magnet.getBoundingClientRect()
        magnet.style.translate = `${(x - box.left - box.width / 2) * .08}px ${(y - box.top - box.height / 2) * .12}px`
      }
      const hero = target.closest<HTMLElement>('.hero')
      if (portrait !== hero) {
        clearLight()
        portrait?.style.removeProperty('--px')
        portrait?.style.removeProperty('--py')
        portrait = hero
      }
      if (hero) {
        hero.style.setProperty('--light-x', x + 'px')
        hero.style.setProperty('--light-y', (y - hero.getBoundingClientRect().top) + 'px')
        hero.style.setProperty('--px', (x / innerWidth - .5) * 15 + 'px')
        hero.style.setProperty('--py', (y / innerHeight - .5) * 10 + 'px')
      }
    }
    const configure = () => {
      reset()
      if (enabled.matches) window.addEventListener('pointermove', move)
      else window.removeEventListener('pointermove', move)
    }
    configure()
    enabled.addEventListener('change', configure)
    document.documentElement.addEventListener('pointerleave', reset)
    window.addEventListener('blur', reset)
    window.addEventListener('scroll', reset, { passive: true })
    return () => {
      reset()
      enabled.removeEventListener('change', configure)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', reset)
      window.removeEventListener('blur', reset)
      window.removeEventListener('scroll', reset)
    }
  }, [])

  return <div className="context-cursor" ref={cursor} hidden aria-hidden="true"><ArrowUpRight size={17}/></div>
}
