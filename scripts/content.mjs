import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

export const files = readdirSync('content').filter(name => name.endsWith('.json'))
export const readContent = () => Object.fromEntries(files.map(name => [name, JSON.parse(readFileSync('content/' + name, 'utf8'))]))

export function validate(data, assets = new Map()) {
  function check(value, key, path) {
    if (typeof value === 'string') {
      assert(value.trim(), path + ' não pode ficar vazio')
      assert(!/[—–]/.test(value), path + ' contém travessão')
      if (/^(href|src|actionHref|articleHref|ctaHref|image|morePath)$/i.test(key)) {
        assert(/^(https:\/\/|mailto:|#|\/(?!\/))/.test(value) && !/[\s\\]/.test(value), path + ' contém um link inválido')
        const url = new URL(value, 'https://local.invalid')
        if (url.hostname === 'local.invalid' && value.startsWith('/')) {
          assert(['/','/projetos','/notas','/midia-blog','/curriculo','/resume'].includes(url.pathname) ||
            assets.has(value) || existsSync(resolve('public', '.' + decodeURIComponent(url.pathname))), path + ' aponta para um arquivo ausente')
        }
      }
      return
    }
    if (!value || typeof value !== 'object') return
    if ('pt' in value || 'en' in value) {
      for (const lang of ['pt','en']) {
        assert(value[lang] != null && String(value[lang]).trim(), path + ' precisa de tradução em ' + lang)
      }
    }
    for (const [name, child] of Object.entries(value)) check(child, name, path + '.' + name)
  }
  for (const file of files) {
    assert(data[file], file + ' ausente')
    check(data[file], '', file)
  }
  assert(data['interfaceContent.json'].about.stats.length > 4, 'Preencha as duas páginas de métricas')
  const projects = data['projectShowcase.json']
  const destinations = {
    propose: ['https://propose-sable.vercel.app/','https://propose-sable.vercel.app/demonstracao'],
    agentown: ['https://agentown-theta.vercel.app/'],
    remotedesk: ['https://remotedesk-amber.vercel.app/', 'https://desk.reolicodeapi.com/docs/'],
    'reoli-academy': ['https://reoli-academy.vercel.app/','https://reoli-academy.vercel.app/#portal'],
    'reoli-automator': [],
  }
  for (const id of Object.keys(destinations)) {
    const entry = projects.find(p => p.id === id)
    const detail = data['projectCases.json'][id]
    const count = id === 'remotedesk' ? 6 : 5
    assert(detail?.architecture?.length === count, id + ' precisa de ' + count + ' componentes no diagrama')
    assert(entry?.kind && entry.images.length && entry.status, id + ' precisa de capa, categoria e status')
    assert(entry.links.every(link => destinations[id].includes(link.href)), id + ' inclui destino não público')
  }
  assert.equal(new Set(projects.map(p => p.id)).size, projects.length, 'IDs duplicados')
  for (const project of projects) {
    assert(/^[a-z0-9-]+$/.test(project.id), 'ID inválido')
    assert(project.categories.length && project.categories.every(c => ['ia','fullstack','desktop','saas','automacao','corporativo'].includes(c)), 'Categoria inválida')
    for (const key of ['title','stack','problem','contribution','summary']) {
      assert(project[key]?.pt?.trim() && project[key]?.en?.trim(), project.id + ' · ' + key + ' incompleto')
    }
    if (!project.links.length) assert(project.flow?.pt && project.flow?.en, 'Informe o fluxo do projeto')
  }
}
