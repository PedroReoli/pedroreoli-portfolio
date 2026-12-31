import { fireEvent, render } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { LanguageProvider } from '@/context/LanguageContext'
import { MethodSection } from '@/components/home/MethodSection'
import { StackSection } from '@/components/home/StackSection'
import { ResumePage } from '@/pages/ResumePage'
import projects from '@content/projectShowcase.json'
import { method } from '@content/interfaceContent.json'

it.each(['', '/en'])('liga método, tecnologias e currículo aos cases em %s', prefix => {
  const { container, getByRole } = render(
    <LanguageProvider initialPath={prefix + '/'}>
      <MethodSection />
      <StackSection />
      <ResumePage />
    </LanguageProvider>,
  )
  const dialog = container.querySelector<HTMLDialogElement>('dialog[aria-labelledby="tool-name"]')!
  dialog.showModal = vi.fn()
  fireEvent.click(getByRole('button', { name: 'React' }))
  const links = (selector: string) =>
    Array.from(container.querySelectorAll(selector), link => link.getAttribute('href'))
  const path = (id: string) => prefix + '/projetos/' + id
  expect(links('#metodo a')).toEqual(method.steps.map(item => path(item.project)))
  expect(links('.technology-cases a')).toEqual(expect.arrayContaining([path('agentown'), path('propose')]))
  expect(links('.technology-cases a')).not.toContain(path('argos'))
  expect(links('.resume-page a[download]')).toHaveLength(2)
  const featured = projects.filter(p => p.kind).map(p => path(p.id))
  expect(links('.resume-case')).toEqual(expect.arrayContaining(featured))
})

it('sincroniza a camada do método com o foco e o ponteiro sem alterar os links', () => {
  const { container } = render(<LanguageProvider><MethodSection /></LanguageProvider>)
  const links = container.querySelectorAll('#metodo a')
  const currentLayer = () => container.querySelector('.method-layer.is-active text')
  expect(currentLayer()).toHaveTextContent('01')
  fireEvent.focus(links[3])
  expect(currentLayer()).toHaveTextContent('04')
  expect(links[3].closest('li')).toHaveClass('is-current')
  fireEvent.pointerOver(links[5], { pointerType: 'mouse' })
  expect(currentLayer()).toHaveTextContent('06')
})
