import { describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import { readFileSync } from 'node:fs'
import { App } from '@/App'
import { projects } from '@/data/projects'
import { caseDetails } from '@/data/projectCases'
import { resume } from '@content/interfaceContent.json'

describe('vitrine de engenharia', () => {
  it('mantém os cases anteriores e só inclui destinos públicos do RemoteDesk', () => {
    const original = ['propose','agentown','remotedesk','reoli-academy','reoli-automator']
    for (const id of original) {
      const item = projects.find(p => p.id === id)
      expect(item?.kind).toBeDefined()
      expect(item?.images.length).toBeGreaterThan(1)
      expect(caseDetails[id]?.architecture.length).toBeGreaterThanOrEqual(5)
    }
    expect(projects.map(item => item.id)).toEqual(expect.arrayContaining(['autocom3','agents','remotedesk','achilles','argos','falaatipica']))
    const remote = projects.find(p => p.id === 'remotedesk')!
    expect(remote.links.map(link => link.href)).toEqual(['https://remotedesk-amber.vercel.app/','https://desk.reolicodeapi.com/docs/'])
    expect(remote.images.length).toBeGreaterThan(0)
    expect(JSON.stringify(projects.filter(p => original.includes(p.id)))).not.toMatch(/github\.com|localhost|reolicodeapi\.com\/(agentown|download)/i)
  })

  it('oferece os dois currículos com cinco vínculos e a mesma seleção de projetos', () => {
    for (const lang of ['pt','en'] as const) {
      const profile = resume[lang]
      expect(profile.experience).toHaveLength(5)
      expect(profile.experience.filter(job => job.company === 'SIVIS Tecnologia')).toHaveLength(2)
      expect(profile.projects.map(item => item.name)).toEqual(['remotedesk','achilles','argos','falaatipica'].map(id => projects.find(p => p.id === id)!.name))
      expect(profile.summary).toContain('B2')
      const path = 'public/resume/Pedro-Lucas-Reis-FullStack-AI-Engineer-' + lang.toUpperCase() + '.pdf'
      expect(readFileSync(path).subarray(0,5).toString()).toEqual('%PDF-')
    }
  })

  it('mantém links de navegação e contato no HTML antes da interação', () => {
    const html = renderToString(<App />)
    for (const target of ['/curriculo','/projetos?foco=ia','/projetos?foco=fullstack','/midia-blog']) {
      expect(html).toContain('href="' + target + '"')
    }
    expect(html).toContain('mailto:')
  })
})
