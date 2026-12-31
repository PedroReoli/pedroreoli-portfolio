import { existsSync } from 'node:fs'
import { fireEvent, render } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import projects from '@content/projectShowcase.json'
import { LanguageProvider } from '@/context/LanguageContext'
import { SelectedProjectsSection } from '@/components/home/SelectedProjectsSection'

it.each(['pt', 'en'] as const)('apresenta as telas e a visão rápida do projeto ativo em %s', language => {
  const prefix = language === 'pt' ? '' : '/en'
  const { container, getByRole } = render(
    <LanguageProvider initialPath={prefix + '/'}>
      <SelectedProjectsSection/>
    </LanguageProvider>,
  )
  for (const project of projects.filter(item => item.kind)) {
    fireEvent.click(getByRole('button', { name: project.name }))
    const thumbs = container.querySelectorAll<HTMLButtonElement>('.spot-thumbs button')
    expect(thumbs).toHaveLength(project.images.length)
    expect(thumbs[0]).toHaveAttribute('aria-pressed', 'true')
    thumbs.forEach((button, index) => {
      const image = project.images[index]
      expect(button).toHaveAccessibleName(image.alt[language])
      expect(existsSync('public' + button.querySelector('img')!.getAttribute('src'))).toBe(true)
      fireEvent.click(button)
      expect(container.querySelector('.spot-photo img')).toHaveAttribute('src', image.src)
    })
    const dialog = container.querySelector<HTMLDialogElement>('.spot-dialog')!
    dialog.showModal = vi.fn()
    fireEvent.click(getByRole('button', { name: language === 'pt' ? 'Visão rápida' : 'Quick look' }))
    expect(dialog.showModal).toHaveBeenCalledOnce()
    expect(dialog).toHaveTextContent(project.problem[language])
    expect(dialog).toHaveTextContent(project.contribution[language])
    expect(dialog.querySelector('a')).toHaveAttribute('href', prefix + '/projetos/' + project.id)
  }
})
