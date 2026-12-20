import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { AboutSection } from '../components/home/AboutSection'
import { LanguageProvider } from '../context/LanguageContext'
import { interfaceContent } from '../data/content'

describe('Sobre: conteúdo real sem cartão sobre o rosto', () => {
  it('preserva título, resumo e todas as estatísticas em ordem', () => {
    const { container } = render(<LanguageProvider><AboutSection /></LanguageProvider>)
    expect(container.querySelector('h2')).toHaveTextContent(interfaceContent.about.pt.title)
    expect([...container.querySelectorAll('.about__summary p')].map(node => node.textContent))
      .toEqual(interfaceContent.about.pt.summary.split('\n'))
    const groups = [...container.querySelectorAll('.stats-grid[data-scroll-chapter]')]
    expect(groups.map(group => group.children.length)).toEqual([4, 4])
    const stats = container.querySelectorAll('.stats-grid > div')
    expect(stats).toHaveLength(interfaceContent.about.stats.length)
    interfaceContent.about.stats.forEach((stat, i) => {
      expect(stats[i]).toHaveTextContent(stat.value)
      expect(stats[i]).toHaveTextContent(stat.pt)
    })
  })

  it('acompanha a rolagem em ambos os sentidos e sincroniza as setas', () => {
    const { container } = render(<LanguageProvider><AboutSection /></LanguageProvider>)
    const section = container.querySelector('section')!
    const shell = container.querySelector('.about__shell')!
    Object.defineProperty(section, 'offsetHeight', { value: 900 })
    Object.defineProperty(shell, 'offsetHeight', { value: 600 })
    let top = 0
    vi.spyOn(section, 'getBoundingClientRect').mockImplementation(() => new DOMRect(0, top, 1024, 900))
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    try {
      fireEvent.resize(window)
      top = -200
      fireEvent.scroll(window)
      expect(section).toHaveTextContent('02 / 02')
      top = -40
      fireEvent.scroll(window)
      expect(section).toHaveTextContent('01 / 02')
      expect(scroll).not.toHaveBeenCalled()
      fireEvent.click(section.querySelectorAll('button')[1])
      expect(scroll).toHaveBeenCalledWith({ top: window.scrollY + 260, behavior: 'instant' })
      expect(section).toHaveTextContent('02 / 02')
    } finally {
      scroll.mockRestore()
    }
  })
})
