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
  expect(root.querySelectorAll('.stats-grid:not([hidden])')).toHaveLength(2)
  expect(root.querySelectorAll('.career-list summary')).toHaveLength(5)
  const category = root.querySelectorAll('.stack-index button')[2]
  fireEvent.click(category)
  fireEvent.scroll(window)
  expect(category).toHaveAttribute('aria-pressed', 'true')
  expect(scroll).not.toHaveBeenCalled()
})

it('oferece atalhos e seleção de projeto por nome', () => {
  const root = renderPhone()
  fireEvent.click(root.querySelector('.menu-trigger')!)
  for (const link of root.querySelectorAll<HTMLAnchorElement>('.section-shortcuts a')) {
    expect(root.querySelector(link.hash)).toBeInTheDocument()
  }
  expect(root.querySelector('.work-cover')).toBeInTheDocument()
  fireEvent.change(root.querySelector('.project-picker select')!, { target: { value: '2' } })
  expect(root.querySelector('.home-project:not([hidden]) h3')).toHaveTextContent('RemoteDesk')
})
