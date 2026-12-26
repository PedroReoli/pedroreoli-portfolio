import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { LanguageProvider } from '@/context/LanguageContext'
import { RouterProvider } from '@/context/RouterContext'
import { ProjectsPage } from '@/pages/ProjectsPage'

function renderPage() {
  return render(<LanguageProvider><RouterProvider><ProjectsPage /></RouterProvider></LanguageProvider>)
}

describe('Página de Projetos', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/projetos')
    localStorage.clear()
  })

  it('mostra uma prévia e mantém as referências fora da leitura inicial', () => {
    const { container } = renderPage()
    expect(screen.getByRole('button', { name: /Abrir galeria.*13/ })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Ver case' })).toHaveLength(1)
    expect(screen.queryByRole('navigation', { name: 'Sumário' })).toBeNull()
    expect(screen.getByRole('link', { name: /Conhecer a Autocom3/ })).toHaveAttribute('href', 'https://www.autocom3.com.br/')
    const details = container.querySelector('.scene-cut:not([hidden]) .work-details')!
    expect(details).toHaveTextContent(/dados fictícios e mascarados/i)
    expect(details.querySelector('a')).toHaveAttribute('href', 'https://www.autocom3.com.br/')
  })

  it('alterna categorias mantendo parâmetros adicionais e links verificáveis', () => {
    window.history.replaceState(null, '', '/projetos?origem=home')
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Full Stack' }))
    expect(window.location.search).toContain('origem=home')
    expect(window.location.search).toContain('foco=fullstack')
    expect(screen.getByRole('link', { name: 'Autocom3 + Autocom3 Flex' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('link', { name: 'FalaAtípica' })).toHaveAttribute('href', '#falaatipica')
    expect(screen.queryByRole('heading', { name: 'Organon' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'IA' }))
    expect(screen.getByRole('heading', { name: 'Achilles CDP Agent' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'RemoteDesk' })).toBeInTheDocument()
  })

  it('acompanha o histórico e abre referências antigas no projeto correspondente', () => {
    window.history.replaceState(null, '', '/projetos?foco=fullstack')
    const { container } = renderPage()
    expect(screen.getByRole('button', { name: 'Full Stack' })).toHaveAttribute('aria-pressed', 'true')
    window.history.replaceState(null, '', '/projetos?tipo=gerais#argos-diagrama')
    fireEvent.popState(window)
    expect(screen.getByRole('button', { name: 'IA' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('link', { name: 'Argos-Action-1.5B' })).toHaveAttribute('aria-current', 'true')
    const details = container.querySelector('.scene-cut:not([hidden]) .work-details')!
    expect(details).toHaveTextContent(/132 casos inéditos.*92%.*28 casos/)
    expect(details.querySelector('a[href*="kaggle.com/code/"]')).toBeTruthy()
    expect(details.querySelector('a[href*="medium.com"]')).toBeTruthy()
    window.history.replaceState(null, '', '/projetos?tipo=ia#remotedesk')
    fireEvent(window, new HashChangeEvent('hashchange'))
    expect(screen.getByRole('link', { name: 'RemoteDesk' })).toHaveAttribute('aria-current', 'true')
    expect(container.querySelector('.scene-cut:not([hidden]) .work-details')).toHaveTextContent(/consentimento local/i)
    expect(container.querySelector('.scene-cut:not([hidden]) .work-details a')).toBeNull()
  })

  it('mantém os textos em inglês e identifica links externos', () => {
    window.history.replaceState(null, '', '/en/projetos?foco=ia#achilles')
    const { container } = renderPage()
    expect(screen.getByRole('button', { name: 'AI' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'View case' })).toBeInTheDocument()
    const link = container.querySelector('.scene-cut:not([hidden]) .work-details a')
    expect(link).toHaveAttribute('aria-label', expect.stringMatching(/Code and documentation.*opens in a new tab/i))
    expect(link).toHaveAttribute('href', 'https://github.com/PedroReoli/Achilles-CDP-Agent')
  })
})
