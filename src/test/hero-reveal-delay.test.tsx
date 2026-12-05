import { act, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HeroSection } from '@/components/home/HeroSection'
import { LanguageProvider } from '@/context/LanguageContext'

describe('HeroSection reveal hold', () => {
  const originalIntersectionObserver = globalThis.IntersectionObserver
  const originalAnimate = Element.prototype.animate
  const originalMatchMedia = window.matchMedia
  let observeMock: ReturnType<typeof vi.fn>
  let unobserveMock: ReturnType<typeof vi.fn>
  let disconnectMock: ReturnType<typeof vi.fn>
  let observerCallback: IntersectionObserverCallback | null = null

  beforeEach(() => {
    vi.useFakeTimers()
    observeMock = vi.fn()
    unobserveMock = vi.fn()
    disconnectMock = vi.fn()
    observerCallback = null

    class MockIntersectionObserver implements IntersectionObserver {
      readonly root = null
      readonly rootMargin = '0px'
      readonly thresholds = [0]

      constructor(cb: IntersectionObserverCallback) {
        observerCallback = cb
      }

      observe = observeMock as unknown as (target: Element) => void
      unobserve = unobserveMock as unknown as (target: Element) => void
      disconnect = disconnectMock as unknown as () => void
      takeRecords = () => []
    }

    globalThis.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver
    Element.prototype.animate = vi.fn(() => ({
      cancel: vi.fn(),
      then: (cb: () => void) => Promise.resolve().then(cb),
    })) as unknown as typeof Element.prototype.animate
    window.matchMedia = vi.fn(() => ({
      matches: false,
      media: '(prefers-reduced-motion: reduce)',
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as unknown as typeof window.matchMedia
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true })
  })

  afterEach(() => {
    vi.useRealTimers()
    globalThis.IntersectionObserver = originalIntersectionObserver
    Element.prototype.animate = originalAnimate
    window.matchMedia = originalMatchMedia
  })

  it('keeps the portrait clear for 3500ms after it loads', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValueOnce(false)
    const { container } = render(
      <LanguageProvider>
        <HeroSection />
      </LanguageProvider>,
    )

    const revealedNodes = container.querySelectorAll('[data-reveal]')
    expect(revealedNodes.length).toBeGreaterThan(0)
    revealedNodes.forEach((node) => {
      expect(node).toHaveClass('is-reveal-observed')
    })
    expect(observeMock).not.toHaveBeenCalled()

    const hero = container.querySelector('.hero')
    const portrait = container.querySelector('img')!
    expect(hero).toHaveClass('is-reveal-held')
    act(() => vi.advanceTimersByTime(3500))
    expect(observeMock).not.toHaveBeenCalled()

    act(() => portrait.dispatchEvent(new Event('load')))
    act(() => vi.advanceTimersByTime(3499))
    expect(observeMock).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(observeMock).toHaveBeenCalledTimes(revealedNodes.length)
    expect(hero).not.toHaveClass('is-reveal-held')
    expect(observerCallback).not.toBeNull()
  })

  it('starts Hero reveal observation immediately when the user scrolls', () => {
    const { container } = render(
      <LanguageProvider>
        <HeroSection />
      </LanguageProvider>,
    )

    const revealedNodes = container.querySelectorAll('[data-reveal]')
    expect(observeMock).not.toHaveBeenCalled()

    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })

    expect(observeMock).toHaveBeenCalledTimes(revealedNodes.length)
  })
})
