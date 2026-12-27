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
  assert.equal(projects[0].id, 'autocom3', 'Autocom3 deve abrir a vitrine')
  assert.equal(new Set(projects.map(p => p.id)).size, projects.length, 'IDs duplicados')
  for (const project of projects) {
    assert(/^[a-z0-9-]+$/.test(project.id), 'ID inválido')
    assert(project.categories.length && project.categories.every(c => ['ia','fullstack'].includes(c)), 'Categoria inválida')
    for (const key of ['title','stack','problem','contribution','summary']) {
      assert(project[key]?.pt?.trim() && project[key]?.en?.trim(), project.id + ' · ' + key + ' incompleto')
    }
    if (!project.links.length) assert(project.flow?.pt && project.flow?.en, 'Informe o fluxo do projeto')
    if (project.id === 'remotedesk') {
      assert(!project.images.length && !project.links.length && !/https?:|www\.|\b(?:\d{1,3}\.){3}\d{1,3}\b/i.test(JSON.stringify(project)), 'RemoteDesk deve permanecer privado')
    }
  }
}
