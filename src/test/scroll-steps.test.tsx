import { fireEvent } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { renderHome } from './home-fixture'

it.each([
  ['#projetos-selecionados', '.spot-track button', '.spot-slide'],
  ['#stack', '.stack-index button', '.stack-grid > article'],
  ['#experiencia', '[data-experience-date]', '.timeline-v__item'],
])('sincroniza a rolagem e os controles de %s nos dois sentidos', (id, selector, items) => {
  const { container } = renderHome()
  const section = container.querySelector(id)!
  const shell = section.querySelector('.shell')!
  const buttons = section.querySelectorAll(selector)
  const panels = section.querySelectorAll(items)
  const last = panels.length - 1
  let top = 0
  let height = 600
  Object.defineProperty(shell, 'offsetHeight', { get: () => height })
  Object.defineProperty(section, 'offsetHeight', { get: () => height + last * 300 })
  vi.spyOn(section, 'getBoundingClientRect').mockImplementation(() => new DOMRect(0, top, 1024, 900))
  const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  try {
    fireEvent.resize(window)
    expect(section).toHaveAttribute('data-pinned')
    for (let i = 0; i <= last * 2; i++) {
      const index = last - Math.abs(last - i)
      top = -index * 300
      fireEvent.scroll(window)
      expect(buttons[index]).toHaveAttribute('aria-pressed', 'true')
      expect(panels[index]).not.toHaveAttribute('hidden')
      expect([...panels].filter(panel => !panel.hasAttribute('hidden'))).toHaveLength(1)
    }
    expect(scroll).not.toHaveBeenCalled()
    fireEvent.click(buttons[1])
    expect(scroll).toHaveBeenCalledWith({ top: window.scrollY + 300, behavior: 'instant' })
    height = window.innerHeight + 100
    fireEvent.resize(window)
    expect(section).not.toHaveAttribute('data-pinned')
    fireEvent.click(buttons[last])
    expect(buttons[last]).toHaveAttribute('aria-pressed', 'true')
    expect(scroll).toHaveBeenCalledTimes(1)
  } finally {
    scroll.mockRestore()
  }
})
