import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { App } from '../App';

class IntersectionObserverMock {
  root = null;
  rootMargin = '';
  thresholds = [];
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn().mockReturnValue([]);
}

Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: IntersectionObserverMock,
});

Object.defineProperty(global, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: IntersectionObserverMock,
});

describe('Application Rendering & Integration Tests', () => {
  beforeEach(() => {
    window.history.pushState(null, '', '/');
    localStorage.clear();
  });

  it('renders home page with all essential editorial sections', () => {
    render(<App />);

    // Skip Link
    expect(screen.getByText('Pular para o conteúdo')).toBeInTheDocument();

    // Brand in Header
    expect(screen.getByRole('link', { name: 'Ir para o início' })).toHaveTextContent('Pedro Reoli');

    // Hero Section
    expect(screen.getByText('Full Stack Developer · AI Engineer')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pedro Reoli', level: 1 })).toBeInTheDocument();

    // About Section
    expect(screen.getByText('Quem eu sou')).toBeInTheDocument();
    expect(screen.getAllByText('04')[0]).toBeInTheDocument();
    expect(screen.getByText('anos de experiência')).toBeInTheDocument();

    // Selected Projects Section
    const selectedProjects = within(screen.getByRole('list', { name: 'Trabalhos selecionados' }));
    expect(selectedProjects.getByText('Autocom3')).toBeInTheDocument();
    expect(selectedProjects.getByText('Achilles')).toBeInTheDocument();
    expect(selectedProjects.getByText('Argos-Action-1.5B')).toBeInTheDocument();

    // Stack Section
    expect(screen.getByText('MINHA')).toBeInTheDocument();
    expect(screen.getByText('STACK.')).toBeInTheDocument();
    expect(screen.getAllByText('React')[0]).toBeInTheDocument();
    expect(screen.getAllByText('TypeScript')[0]).toBeInTheDocument();

    // Purpose Section
    expect(screen.getByText('VOZ')).toBeInTheDocument();
    expect(screen.getByText('para todos.')).toBeInTheDocument();

    // Experience Section
    expect(screen.getByText('TRAJETÓRIA.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Nov/2024' }));
    expect(within(screen.getByRole('list', { name: 'Capítulos da trajetória' })).getByRole('heading', { name: 'Autocom3' })).toBeInTheDocument();

    // Technical and academic work
    const production = within(screen.getByRole('region', { name: 'Produção Técnica e Acadêmica' }));
    expect(production.getByRole('link', { name: 'Ver a avaliação' })).toHaveAttribute('href', '/notas#argos-avaliacao');
    expect(production.getByRole('heading', { name: 'FalaAtípica' })).toBeInTheDocument();

    // Footer
    expect(screen.getByText('VAMOS')).toBeInTheDocument();
    expect(screen.getByText('CONVERSAR.')).toBeInTheDocument();
  });

  it('toggles language between PT and EN smoothly', () => {
    render(<App />);

    // Initially in Portuguese
    expect(screen.getByText('Construo sistemas que empresas usam todos os dias', { exact: false })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('pt-BR');

    // Click language switch button (desktop or mobile)
    const langButtons = screen.getAllByRole('button', { name: /mudar idioma para inglês/i });
    fireEvent.click(langButtons[0]);

    // Now in English
    expect(screen.getByText('I build software companies use every day', { exact: false })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Technical and Academic Work' })).toBeInTheDocument();
    expect(screen.getByText('Who I am')).toBeInTheDocument();
    expect(screen.getByText('years of experience')).toBeInTheDocument();
    expect(screen.getByText('VOICE')).toBeInTheDocument();
    expect(screen.getByText('for all.')).toBeInTheDocument();
    expect(screen.getByText('JOURNEY.')).toBeInTheDocument();
    expect(screen.getByText("LET'S")).toBeInTheDocument();
    expect(screen.getByText('TALK.')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
  });

  it('navigates to projects page and filters between corporate and applied AI', () => {
    window.history.pushState(null, '', '/projetos');
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'PROJETOS' })).toBeInTheDocument();

    // Os filtros são botões de pressão (não abas): estado exposto por aria-pressed.
    const corporateFilter = screen.getByRole('button', { name: 'Corporativo' });
    const aiFilter = screen.getByRole('button', { name: 'Projetos com IA Aplicada' });
    expect(corporateFilter).toHaveAttribute('aria-pressed', 'true');
    expect(aiFilter).toHaveAttribute('aria-pressed', 'false');

    // Case editorial da categoria corporativa (nome real em projectEditorial.ts).
    expect(screen.getByRole('heading', { name: 'Autocom3', level: 2 })).toBeInTheDocument();

    // Troca de categoria pela barra de filtros editorial
    fireEvent.click(aiFilter);

    expect(aiFilter).toHaveAttribute('aria-pressed', 'true');
    expect(corporateFilter).toHaveAttribute('aria-pressed', 'false');
    expect(window.location.search).toContain('tipo=ia');
    expect(screen.getByRole('heading', { name: 'Achilles CDP Agent' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Argos-Action-1.5B' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Autocom3', level: 2 })).not.toBeInTheDocument();
  });

  it('navigates to notes & media page', () => {
    window.history.pushState(null, '', '/midia-blog');
    render(<App />);

    expect(screen.getByText('NOTAS')).toBeInTheDocument();
    expect(screen.getByText('FalaAtípica em destaque no UniFOA.')).toBeInTheDocument();
    expect(screen.getByText('Por dentro do código')).toBeInTheDocument();
  });

  it('renders 404 page for unmatched routes', () => {
    window.history.pushState(null, '', '/caminho-inexistente');
    render(<App />);

    expect(screen.getByText('FORA')).toBeInTheDocument();
    expect(screen.getByText('DE ROTA.')).toBeInTheDocument();
    expect(screen.getByText('Voltar ao início')).toBeInTheDocument();
  });

  it('resolves route aliases correctly', () => {
    window.history.pushState(null, '', '/midia-e-blog');
    render(<App />);

    expect(screen.getByText('NOTAS')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/midia-blog');
  });

  it('renders and verifies both Hero action buttons: Ver projetos and Curriculo (without ATS label)', () => {
    const { container } = render(<App />);
    const heroSection = container.querySelector('#hero') as HTMLElement;
    expect(heroSection).toBeInTheDocument();

    // 1. Primary Action: Ver projetos
    const projectsBtn = within(heroSection).getByRole('link', { name: /ver projetos/i });
    expect(projectsBtn).toBeInTheDocument();
    expect(projectsBtn).toHaveAttribute('href', '#projetos-selecionados');

    // 2. Resume page link (without ATS in label)
    const resumeBtn = within(heroSection).getByRole('link', { name: /currículo/i });
    expect(resumeBtn).toBeInTheDocument();
    expect(resumeBtn).toHaveAttribute('href', '/curriculo');
    expect(resumeBtn).not.toHaveAttribute('download');
    expect(resumeBtn).toHaveTextContent('Currículo');
    expect(resumeBtn).not.toHaveTextContent(/ats/i);
  });
});
