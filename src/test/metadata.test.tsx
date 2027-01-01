import { render } from '@testing-library/react'
import { it, expect } from 'vitest'
import { LanguageProvider } from '@/context/LanguageContext'
import { SEO } from '@/components/common/SEO'
import { projects } from '@/data/projects'

it('atualiza o JSON-LD ao abrir um case e remove dados do case ao voltar', () => {
  const project = projects[0]
  const graph = () => JSON.parse(document.head.querySelector('script[type="application/ld+json"]')!.textContent!)['@graph']
  const { rerender } = render(<LanguageProvider initialPath="/en"><SEO pageKey="projects" project={project} /></LanguageProvider>)
  expect(graph().at(-2).url).toBe(document.querySelector('link[rel=canonical]')?.getAttribute('href'))
  expect(graph().at(-2).name).toBe(project.title.en)
  rerender(<LanguageProvider initialPath="/en"><SEO pageKey="home" /></LanguageProvider>)
  expect(graph().map((item: {'@type':string}) => item['@type'])).toEqual(['Person','WebSite'])
  expect(document.head.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(1)
})
