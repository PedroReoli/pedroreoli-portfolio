import { fireEvent, within } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import catalog from '@content/projectShowcase.json'
import { technologyContent } from '../data/content'
import { renderHome } from './home-fixture'

const projects = catalog.filter(p => p.kind)

describe('Projetos da Home e ferramentas: conteúdo completo', () => {
  it('expõe descrição e destino de cada projeto sem depender de hover', () => {
    const { container } = renderHome()
    const cards = container.querySelectorAll('.spot-slide')
    expect(cards).toHaveLength(projects.length)
    projects.forEach((project, i) => {
      expect(cards[i]).toHaveTextContent(project.title.pt)
      expect(cards[i].querySelector('.spot-copy p')).toHaveTextContent(project.summary.pt)
      expect(cards[i].querySelector('.spot-copy p')).not.toHaveTextContent(/92.2%|Windows nativo/)
      expect(cards[i].querySelector('a')).toHaveAttribute('href', '/projetos/' + project.id)
    })
    expect(container.querySelector('.project-selector a')).toHaveAttribute('href', '/projetos')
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
  const current = () => container.querySelector('.spot-slide:not([hidden]) h3')
  const controls = container.querySelector<HTMLElement>('.spotlight .scene-controls')!
  expect(current()).toHaveTextContent('Propose')
  fireEvent.keyDown(controls, { key: 'ArrowLeft' })
  expect(current()).toHaveTextContent(projects.at(-1)!.title.pt)
  fireEvent.click(within(controls).getByRole('button', { name: 'Próximo' }))
  expect(current()).toHaveTextContent('Propose')
  expect(container.querySelectorAll('.spot-slide:not([hidden])')).toHaveLength(1)
})
