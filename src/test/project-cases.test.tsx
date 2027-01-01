import { projectById } from '@/data/projects'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { LanguageProvider } from '@/context/LanguageContext'
import { ProjectCasePage } from '@/pages/ProjectCasePage'
import { caseDetails } from '@/data/projectCases'

it.each(Object.keys(caseDetails))('renders a navigable, localized case for %s', id => {
  const { container } = render(<LanguageProvider initialPath="/en"><ProjectCasePage id={id} /></LanguageProvider>)
  expect(screen.getByRole('heading', { level: 1 })).toBeVisible()
  expect(screen.getByRole('link', { name: 'All projects' })).toHaveAttribute('href', '/en/projetos#' + id)
  const map = within(screen.getByRole('group', { name: 'System components' }))
  const nodes = map.getAllByRole('button')
  expect(nodes).toHaveLength(caseDetails[id]!.architecture.length)
  for (const node of nodes) {
    fireEvent.click(node)
    expect(node).toHaveAttribute('aria-pressed', 'true')
    expect(container.querySelector('#component-info h3')?.textContent).toEqual(node.textContent)
  }
  const images = container.querySelectorAll('.study-thumbs button')
  const gallery = projectById(id)!.images
  expect(images).toHaveLength(gallery.length > 1 ? gallery.length : 0)
  if (gallery.length > 1) fireEvent.click(images[1])
  expect(container.querySelector('.study-gallery figcaption')?.textContent).toEqual((gallery[1] ?? gallery[0]).alt.en)
  expect(container.querySelector('video')).toBeNull()
})

it.each([
  ['propose', '/', false, 'propose-video.mp4', 'propose.vtt'],
  ['propose', '/en', true, 'propose-mobile-video-en.mp4', 'propose-en.vtt'],
  ['agentown', '/', true, 'filme-vertical.mp4', 'filme.vtt'],
  ['agentown', '/en', false, 'filme-en.mp4', 'filme-en.vtt'],
] as const)('plays %s on demand with captions for %s', (id, initialPath, portrait, film, captions) => {
  const { container } = render(<LanguageProvider initialPath={initialPath}><ProjectCasePage id={id} /></LanguageProvider>)
  const media = vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: portrait } as MediaQueryList)
  try {
    fireEvent.click(container.querySelector('#video button')!)
    const video = container.querySelector('video')!
    expect(video.src.endsWith('/' + film)).toBe(true)
    expect(video.muted).toBe(true)
    expect(video.controls).toBe(true)
    expect(video.querySelector('track')?.src.endsWith('/' + captions)).toBe(true)
    fireEvent.error(video)
    expect(screen.getByRole('alert')).toBeVisible()
  } finally {
    media.mockRestore()
  }
})
