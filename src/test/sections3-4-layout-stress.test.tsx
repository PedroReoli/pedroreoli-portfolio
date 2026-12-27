import { fireEvent, within } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import projects from '@content/projectShowcase.json'
import { technologyContent } from '../data/content'
import { renderHome } from './home-fixture'

describe('Projetos da Home e ferramentas: conteúdo completo', () => {
  it('expõe descrição e destino de cada projeto sem depender de hover', () => {
    const { container } = renderHome()
    const cards = container.querySelectorAll('.home-project')
    expect(cards).toHaveLength(projects.length)
    projects.forEach((project, i) => {
      expect(cards[i]).toHaveTextContent(project.title.pt)
      expect(cards[i].querySelector('.project-card__desc')).toHaveTextContent(project.summary.pt)
      expect(cards[i].querySelector('.project-card__desc')).not.toHaveTextContent(/92.2%|Windows nativo/)
      expect(cards[i].querySelector('a')).toHaveAttribute('href', '/projetos#' + project.id)
    })
    expect(cards[projects.findIndex(p => p.id === 'argos')]).toHaveTextContent('Argos-Action-1.5B')
    expect(cards[projects.findIndex(p => p.id === 'argos')].querySelector('a')).toHaveAttribute('href', '/projetos#argos')
  })
  it('expõe todos os grupos e ferramentas com seus ícones', () => {
    const { container } = renderHome()
    const groups = container.querySelectorAll('.stack-grid > article')
    expect(groups).toHaveLength(technologyContent.groups.length)
    technologyContent.groups.forEach((group, i) => {
      expect(groups[i]).toHaveTextContent(group.title.pt)
      group.tools.forEach(tool => expect(groups[i]).toHaveTextContent(tool.name))
      expect(groups[i].querySelectorAll('li')).toHaveLength(group.tools.length)
    })
  })
})

it('troca a área sem empilhar as demais tecnologias', () => {
  const { getByRole, queryByRole } = renderHome()
  fireEvent.click(getByRole('button', { name: /Back-end & Dados/ }))
  expect(getByRole('button', { name: 'Python' })).toBeVisible()
  expect(queryByRole('button', { name: 'React' })).toBeNull()
})

it('mantém um único projeto ativo e permite voltar do primeiro ao último pelo teclado', () => {
  const { container } = renderHome()
  const current = () => container.querySelector('.home-project:not([hidden]) h3')
  const controls = container.querySelector<HTMLElement>('.work-section .scene-controls')!
  expect(current()).toHaveTextContent('Autocom3')
  fireEvent.keyDown(controls, { key: 'ArrowLeft' })
  expect(current()).toHaveTextContent(projects.at(-1)!.title.pt)
  fireEvent.click(within(controls).getByRole('button', { name: 'Próximo' }))
  expect(current()).toHaveTextContent('Autocom3')
  expect(container.querySelectorAll('.home-project:not([hidden])')).toHaveLength(1)
})
