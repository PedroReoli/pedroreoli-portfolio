import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { LanguageProvider } from '@/context/LanguageContext'
import { Footer } from '@/components/layout/Footer'
import { homeContent } from '../data/content'
import { renderHome, sectionIds } from './home-fixture'

describe('Home: leitura em fluxo normal substitui painéis sincronizados', () => {
  it('monta as seções na ordem de leitura do documento', () => {
    const { container } = renderHome()
    expect([...container.querySelectorAll('.home > section')].map(s => s.id)).toEqual(sectionIds)
    expect(container.querySelector('[data-film-panel], .film-content, .film-track')).toBeNull()
  })
  it('oferece todo o conteúdo antes de qualquer evento de scroll', () => {
    const { container } = renderHome()
    sectionIds.forEach(id => {
      const section = container.querySelector('#' + id)
      expect(section).toBeVisible()
      expect(section).not.toHaveAttribute('hidden')
      expect(section).not.toHaveAttribute('aria-hidden', 'true')
    })
    homeContent.experienceItems.forEach(item => expect(container).toHaveTextContent(item.description.pt))
  })
  it('contato fecha o documento fora da experiência, uma única vez', () => {
    const { container } = renderHome()
    expect(container.querySelectorAll('footer#contato')).toHaveLength(1)
    expect(container.querySelector('#experiencia footer')).toBeNull()
    expect(container.querySelector('main')?.nextElementSibling?.tagName).toBe('FOOTER')
    expect(container.querySelectorAll('.contact-grid a')).toHaveLength(3)
    expect(container.querySelectorAll('footer a[download]')).toHaveLength(2)
  })
})


it.each(['', '/en'])('agrupa no rodapé a leitura e os dois PDFs em %s', prefix => {
  const { container } = render(<LanguageProvider initialPath={prefix + '/'}><Footer /></LanguageProvider>)
  const resume = container.querySelector('.contact-resume')!
  expect(resume.querySelector('a')).toHaveAttribute('href', prefix + '/curriculo')
  const downloads = Array.from(resume.querySelectorAll('a[download]'))
  expect(downloads.map(link => link.getAttribute('href')?.split('-').at(-1))).toEqual(['PT.pdf', 'EN.pdf'])
  expect(downloads[prefix ? 1 : 0]).toHaveClass('resume-page__button--primary')
})
