import { useRef, type TouchEvent } from 'react'

type Gesture = { x: number; y: number }

// A página continua responsável pelo eixo vertical. Não interceptamos o gesto nativo.
export function useSwipeSteps(index: number, count: number, select: (next: number) => void) {
  const start = useRef<Gesture | null>(null)

  const moving = useRef<HTMLElement | null>(null)

  function cancel() {
    if (moving.current) {
      moving.current.style.removeProperty('--drag')
      moving.current = null
    }
    start.current = null
  }

  return {
    onTouchStart(event: TouchEvent<HTMLElement>) {
      cancel()
      const { touches, target, currentTarget } = event
      if (count < 2 || touches.length !== 1 || !(target instanceof Element)) return
      if (target.closest('dialog') !== currentTarget.closest('dialog')) return
      if (target.closest('[data-mode="zoom"], input, textarea, select')) return
      if ((window.visualViewport?.scale ?? 1) > 1) return
      const { clientX: x, clientY: y } = touches[0]
      // As bordas pertencem aos gestos de histórico do navegador.
      if (x > 24 && x < window.innerWidth - 24) start.current = { x, y }
    },
    onTouchMove({ touches, currentTarget }: TouchEvent<HTMLElement>) {
      if (!start.current || touches.length !== 1) return cancel()
      const dx = Math.abs(touches[0].clientX - start.current.x)
      const dy = Math.abs(touches[0].clientY - start.current.y)
      if (dy > 10 && dy >= dx) return cancel()
      if (dx < 8 || dx < dy * 1.8 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const node = currentTarget.matches('img') ? currentTarget : currentTarget.querySelector<HTMLElement>(
        '.stats-grid:not([hidden]), .home-project:not([hidden]), .stack-grid, .timeline-v, .work-preview'
      )
      if (!node) return
      moving.current = node
      const delta = touches[0].clientX - start.current.x
      node.style.setProperty('--drag', Math.max(-56, Math.min(56, delta * .36)) + 'px')
    },
    onTouchCancel: cancel,
    onTouchEnd({ changedTouches }: TouchEvent<HTMLElement>) {
      const origin = start.current
      cancel()
      if (!origin || !changedTouches.length) return
      const dx = changedTouches[0].clientX - origin.x
      const dy = changedTouches[0].clientY - origin.y
      if (Math.abs(dx) < Math.max(48, Math.abs(dy) * 1.8)) return
      select((index + (dx < 0 ? 1 : -1) + count) % count)
    },
  }
}
