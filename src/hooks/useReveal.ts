import { compactQuery } from './useCompactNavigation'
import { useLayoutEffect, type RefObject } from 'react'
import { animate } from 'motion/mini'

export interface UseRevealOptions {
  /** Initial delay (ms) before observing elements, cancelled immediately on scroll. */
  holdMs?: number
  holdUntilImage?: RefObject<HTMLImageElement | null>
}

export function useReveal<T extends HTMLElement>(scope: RefObject<T | null>, options?: UseRevealOptions) {
  const holdMs = options?.holdMs ?? 0
  const holdUntilImage = options?.holdUntilImage

  useLayoutEffect(() => {
    const root = scope.current
    if (!root || typeof IntersectionObserver === 'undefined' || typeof Element.prototype.animate !== 'function') return

    if (!root.matches('.hero') && matchMedia(compactQuery).matches) return
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (preference.matches) return
    const image = holdUntilImage?.current

    const animations = new Map<Element, ReturnType<typeof animate>>()
    let observing = false
    let holdTimer: ReturnType<typeof setTimeout> | undefined

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) continue
        const node = entry.target
        show(node)
        const delay = Math.max(0, Number(node.dataset.revealDelay) || 0)
        const animation = animate(node, { opacity: [0, 1], translate: ['0 22px', '0 0'] }, {
          duration: .46,
          delay: delay / 1000,
          ease: [.2, .65, .25, 1],
        })
        animations.set(node, animation)
        void animation.then(() => {
          node.style.removeProperty('opacity')
          node.style.removeProperty('translate')
          animations.delete(node)
        })
      }
    })

    function startObserving() {
      if (observing) return
      observing = true
      clearHold()
      for (const node of nodes) {
        if (node.classList.contains('is-reveal-observed')) {
          observer.observe(node)
        }
      }
    }

    function startHoldTimer() {
      holdTimer = setTimeout(startObserving, holdMs)
    }

    function clearHold() {
      clearTimeout(holdTimer)
      root?.classList.remove('is-reveal-held')
      image?.removeEventListener('load', startHoldTimer)
      image?.removeEventListener('error', startObserving)
      window.removeEventListener('scroll', startObserving)
    }

    function show(node: Element) {
      node.classList.remove('is-reveal-observed')
      observer.unobserve(node)
    }

    function revealFocused(event: FocusEvent) {
      const node = event.target instanceof Element && event.target.closest('[data-reveal]')
      if (node && root?.contains(node)) {
        animations.get(node)?.cancel()
        animations.delete(node)
        show(node)
      }
    }

    function revealWithoutMotion() {
      if (!preference.matches) return
      clearHold()
      observer.disconnect()
      animations.forEach(animation => animation.cancel())
      animations.clear()
      nodes.forEach(node => node.classList.remove('is-reveal-observed'))
    }

    for (const node of nodes) {
      node.classList.add('is-reveal-observed')
    }

    if (holdMs > 0 && window.scrollY === 0) {
      root.classList.add('is-reveal-held')
      if (image && !image.complete) {
        image.addEventListener('load', startHoldTimer, { once: true })
        image.addEventListener('error', startObserving, { once: true })
      } else {
        startHoldTimer()
      }
      window.addEventListener('scroll', startObserving, { passive: true, once: true })
    } else {
      startObserving()
    }

    root.addEventListener('focusin', revealFocused)
    preference.addEventListener('change', revealWithoutMotion)

    return () => {
      clearHold()
      observer.disconnect()
      root.removeEventListener('focusin', revealFocused)
      preference.removeEventListener('change', revealWithoutMotion)
      animations.forEach(animation => animation.cancel())
      nodes.forEach(node => node.classList.remove('is-reveal-observed'))
    }
  }, [scope, holdMs, holdUntilImage])
}
