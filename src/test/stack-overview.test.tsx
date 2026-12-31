import { fireEvent, render, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { LanguageProvider } from '@/context/LanguageContext'
import { StackSection } from '@/components/home/StackSection'
import { technologyContent } from '@/data/content'

it.each(['pt', 'en'] as const)('abre a ficha da tecnologia pelo catálogo da stack em %s', language => {
  const prefix = language === 'pt' ? '' : '/en'
  const { getByRole, container } = render(
    <LanguageProvider initialPath={prefix + '/'}><StackSection /></LanguageProvider>,
  )
  const catalog = container.querySelector<HTMLDialogElement>('.stack-catalog')!
  const details = container.querySelector<HTMLDialogElement>('dialog[aria-labelledby="tool-name"]')!
  for (const dialog of [catalog, details]) dialog.showModal = vi.fn(() => { dialog.open = true })
  const trigger = getByRole('button', { name: language === 'pt' ? 'Ver todas' : 'View all' })
  expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
  fireEvent.click(trigger)
  expect(catalog.showModal).toHaveBeenCalledOnce()
  expect(catalog.querySelectorAll('[aria-haspopup="dialog"]')).toHaveLength(
    technologyContent.groups.flatMap(group => group.tools).length,
  )
  fireEvent.click(within(catalog).getByRole('button', { name: 'Python' }))
  expect(details.showModal).toHaveBeenCalledOnce()
  expect(details).toHaveTextContent('FastAPI')
  expect(within(details).getByRole('link', { name: 'Reoli Automator' }))
    .toHaveAttribute('href', prefix + '/projetos/reoli-automator')
  expect(container.querySelector('.stack-index [aria-pressed=true]')).toHaveTextContent('Interfaces')
})
