import { useLayoutEffect, useRef, useState } from 'react'
import { useReveal } from './useReveal'

export function useScrollSteps(count: number) {
  const ref = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const step = useRef(0)
  const [current, setCurrent] = useState(0)
  useReveal(ref)

  useLayoutEffect(() => {
    const section = ref.current
    const shell = panel.current
    if (!section || !shell) return

    const last = count - 1
    const sync = () => {
      if (!step.current) return
      const progress = -section.getBoundingClientRect().top / step.current
      setCurrent(Math.max(0, Math.min(last, Math.round(progress))))
    }
    const measure = () => {
      // Keep manual navigation when zoom or large text needs more than one screen.
      const fits = last > 0 && shell.offsetHeight <= window.innerHeight + 1
      section.toggleAttribute('data-pinned', fits)
      section.style.setProperty('--scroll-steps', String(last))
      step.current = fits ? (section.offsetHeight - shell.offsetHeight) / last : 0
      sync()
    }
    // O ResizeObserver já faz a primeira medição após o layout do navegador.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    if (observer) observer.observe(shell)
    else measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', sync, { passive: true })
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', sync)
    }
  }, [count])

  function select(index: number) {
    setCurrent(index)
    if (!ref.current || !step.current) return
    const start = window.scrollY + ref.current.getBoundingClientRect().top
    window.scrollTo({ top: start + index * step.current, behavior: 'instant' })
  }

  return { ref, panel, current, select }
}
