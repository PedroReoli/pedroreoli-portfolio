import { afterEach, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { App } from '@/App'
import { compactQuery } from '@/hooks/useCompactNavigation'

afterEach(() => vi.restoreAllMocks())

function renderPhone() {
  const original = window.matchMedia
  vi.spyOn(window, 'matchMedia').mockImplementation(query => ({
    ...original(query), matches: query === compactQuery,
  }))
  window.history.replaceState(null, '', '/')
  return render(<App />).container
}

it('mantém a rolagem livre e a categoria escolhida no celular', () => {
  const root = renderPhone()
  const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  fireEvent.resize(window)
  expect(root.querySelector('[data-pinned]')).toBeNull()
  expect(root.querySelectorAll('.stats-grid:not([hidden])')).toHaveLength(1)
  expect(root.querySelectorAll('.timeline-v__item:not([hidden])')).toHaveLength(1)
  const category = root.querySelectorAll('.stack-index button')[2]
  fireEvent.click(category)
  fireEvent.scroll(window)
  expect(category).toHaveAttribute('aria-pressed', 'true')
  expect(scroll).not.toHaveBeenCalled()
})

function swipe(target: Element, x: number, y: number) {
  const end = { clientX: 200 + x, clientY: 240 + y }
  fireEvent.touchStart(target, { touches: [{ clientX: 200, clientY: 240 }] })
  fireEvent.touchMove(target, { touches: [end] })
  fireEvent.touchEnd(target, { changedTouches: [end] })
}

it.each(['#sobre', '#stack', '#experiencia', '#projetos-selecionados'])(
  'só troca o painel de %s com gesto horizontal intencional',
  selector => {
    const section = renderPhone().querySelector(selector)!
    const counter = section.querySelector('.scene-controls span')!
    swipe(section, -40, -120)
    swipe(section, -80, -70)
    swipe(section, -20, 0)
    expect(counter).toHaveTextContent(/^01/)
    swipe(section, -100, 8)
    expect(counter).toHaveTextContent(/^02/)
    swipe(section, 120, 0)
    expect(counter).toHaveTextContent(/^01/)
  },
)

it('preserva o zoom da prévia e os gestos dentro de diálogos', () => {
  const section = renderPhone().querySelector('.spotlight')!
  const panel = section.querySelector('.product-frame')!
  panel.setAttribute('data-mode', 'zoom')
  swipe(panel, -100, 0)
  const dialog = section.appendChild(document.createElement('dialog'))
  swipe(dialog, -100, 0)
  expect(section.querySelector('.scene-controls span')).toHaveTextContent(/^01/)
})

it('explica o gesto nos quatro controles da home e traduz a dica', () => {
  const root = renderPhone()
  const hints = root.querySelectorAll('.scene-controls .swipe-hint')
  expect(hints).toHaveLength(4)
  hints.forEach(hint => expect(hint).toHaveTextContent('Deslize para o lado'))
  fireEvent.click(root.querySelector('.language-switch')!)
  hints.forEach(hint => expect(hint).toHaveTextContent('Swipe sideways'))
})
