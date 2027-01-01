import { projects, featured } from '@/data/projects'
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

  it('exibe todos os projetos com links permanentes e capa responsiva', () => {
    const { container } = renderPage()
    expect(container.querySelectorAll('.catalog-list article')).toHaveLength(projects.length)
    expect(container.querySelectorAll('.product-display img[srcset]')).toHaveLength(featured.length)
    expect(screen.getByRole('link', { name: 'Portal unificado e aplicativo B2B' })).toHaveAttribute('href', '/projetos/autocom3')
    expect(screen.getByRole('link', { name: 'Propose' })).toHaveAttribute('href', '/projetos/propose')
  })

  it('preserva parâmetros e permite alternar os filtros', () => {
    window.history.replaceState(null, '', '/projetos?origem=home')
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Desktop' }))
    expect(window.location.search).toContain('origem=home')
    expect(window.location.search).toContain('foco=desktop')
    expect(screen.getByRole('link', { name: 'RemoteDesk' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Reoli Automator' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Agentown' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Todos' }))
    expect(screen.getByRole('link', { name: 'Agentown' })).toBeInTheDocument()
  })

  it('acompanha o histórico e mantém âncoras dos links antigos', () => {
    window.history.replaceState(null, '', '/projetos?foco=fullstack')
    const { container } = renderPage()
    expect(screen.getByRole('button', { name: 'Full Stack' })).toHaveAttribute('aria-pressed', 'true')
    window.history.replaceState(null, '', '/projetos?tipo=ia#argos')
    fireEvent.popState(window)
    expect(screen.getByRole('button', { name: 'IA' })).toHaveAttribute('aria-pressed', 'true')
    expect(container.querySelector('#argos h2 a')).toHaveAttribute('href','/projetos/argos')
  })

  it('mantém os textos e destinos dos cases em inglês', () => {
    window.history.replaceState(null, '', '/en/projetos?foco=ia#achilles')
    renderPage()
    expect(screen.getByRole('button', { name: 'AI' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('link', { name: 'Achilles CDP Agent' })).toHaveAttribute('href','/en/projetos/achilles')
    expect(screen.getByRole('link', {name: /Try the demo/})).toHaveAttribute('href','https://propose-sable.vercel.app/demonstracao')
  })
})
