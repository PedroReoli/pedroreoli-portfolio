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
    expect(screen.getAllByRole('button', { name: 'Ver detalhes' })).toHaveLength(1)
    expect(screen.queryByRole('navigation', { name: 'Sumário' })).toBeNull()
    expect(screen.queryByRole('link', { name: /Conhecer a Autocom3/ })).toBeNull()
    const details = container.querySelector('.work-details')!
    expect(details).toHaveTextContent(/dados fictícios e mascarados/i)
    expect(details.querySelector('a')).toHaveAttribute('href', 'https://www.autocom3.com.br/')
  })

  it('alterna categorias mantendo parâmetros adicionais e links verificáveis', () => {
    window.history.replaceState(null, '', '/projetos?origem=home')
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Clientes' }))
    expect(window.location.search).toContain('origem=home')
    expect(window.location.search).toContain('tipo=clientes')
    expect(screen.getByRole('link', { name: 'Loog Proteção Veicular' })).toHaveAttribute('aria-current', 'true')
    expect(screen.getByRole('link', { name: 'Nexus Brazil' })).toHaveAttribute('href', '#nexus')
    expect(screen.queryByRole('heading', { name: 'Organon' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Próprios' }))
    expect(screen.getByRole('heading', { name: 'Achilles CDP Agent' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'GeoAmbiental' })).toBeInTheDocument()
  })

  it('acompanha o histórico e abre referências antigas no projeto correspondente', () => {
    window.history.replaceState(null, '', '/projetos?tipo=gerais')
    const { container } = renderPage()
    expect(screen.getByRole('button', { name: 'Clientes' })).toHaveAttribute('aria-pressed', 'true')
    window.history.replaceState(null, '', '/projetos?tipo=gerais#argos-diagrama')
    fireEvent.popState(window)
    expect(screen.getByRole('button', { name: 'IA' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('link', { name: 'Argos-Action-1.5B' })).toHaveAttribute('aria-current', 'true')
    const details = container.querySelector('.work-details')!
    expect(details).toHaveTextContent(/132 casos inéditos.*92%.*28 casos/)
    expect(details.querySelector('a[href*="kaggle.com/code/"]')).toBeTruthy()
    expect(details.querySelector('a[href*="medium.com"]')).toBeTruthy()
    window.history.replaceState(null, '', '/projetos?tipo=ia#organon')
    fireEvent(window, new HashChangeEvent('hashchange'))
    expect(screen.getByRole('link', { name: 'Organon' })).toHaveAttribute('aria-current', 'true')
    expect(container.querySelector('.work-details')).toHaveTextContent(/repositório privado/i)
    expect(container.querySelector('.work-details a')).toBeNull()
  })

  it('mantém os textos em inglês e identifica links externos', () => {
    localStorage.setItem('pedroreoli_language', 'en')
    window.history.replaceState(null, '', '/projetos?tipo=proprios#geoambiental')
    const { container } = renderPage()
    expect(screen.getByRole('button', { name: 'Personal' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'View details' })).toBeInTheDocument()
    const link = container.querySelector('.work-details a')
    expect(link).toHaveAttribute('aria-label', expect.stringMatching(/Code and documentation.*opens in a new tab/i))
    expect(link).toHaveAttribute('href', 'https://github.com/PedroReoli/showcase-geoambiental-vr')
  })
})
