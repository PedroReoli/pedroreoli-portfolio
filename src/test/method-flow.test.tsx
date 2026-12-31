import { fireEvent, render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { LanguageProvider } from '@/context/LanguageContext'
import { MethodSection } from '@/components/home/MethodSection'

it.each([
  ['/', 'Fluxo do Propose', 'Meu processo', 'Gravação do rascunho', 'Confirmação no editor'],
  ['/en', 'Propose flow', 'My process', 'Draft storage', 'Editor confirmation'],
])('mantém a camada selecionada entre o processo e o exemplo em %s', (path, flow, process, storage, confirmation) => {
  const { container, getByRole } = render(
    <LanguageProvider initialPath={path}><MethodSection /></LanguageProvider>
  )
  fireEvent.click(getByRole('button', { name: flow }))
  fireEvent.click(getByRole('button', { name: storage }))
  expect(container.querySelector('.method-layer.is-active text')).toHaveTextContent('05')
  expect(container.querySelector('.method-story li.is-current')).toHaveTextContent('PostgreSQL')
  fireEvent.click(getByRole('button', { name: confirmation }))
  expect(container.querySelector('.method-intro svg')).toHaveClass('is-complete')
  fireEvent.click(getByRole('button', { name: process }))
  expect(container.querySelector('.method-story li.is-current a')).toHaveTextContent('Reoli Academy')
})
