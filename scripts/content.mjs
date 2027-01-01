import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { validateProjects } from './projects/validate.mjs'
import assert from 'node:assert/strict'

export const files = readdirSync('content').filter((name) => name.endsWith('.json'))
export const readContent = () =>
  Object.fromEntries(files.map((name) => [name, JSON.parse(readFileSync('content/' + name, 'utf8'))]))

export function validate(data, assets = new Map()) {
  function check(value, key, path) {
    if (typeof value === 'string') {
      assert(value.trim(), path + ' não pode ficar vazio')
      assert(!/[—–]/.test(value), path + ' contém travessão')
      if (/^(href|src|actionHref|articleHref|ctaHref|image|morePath)$/i.test(key)) {
        assert(
          /^(https:\/\/|mailto:|#|\/(?!\/))/.test(value) && !/[\s\\]/.test(value),
          path + ' contém um link inválido',
        )
        const url = new URL(value, 'https://local.invalid')
        if (url.hostname === 'local.invalid' && value.startsWith('/')) {
          const local = decodeURIComponent(url.pathname)
          assert(!local.includes('\\') && !local.split('/').includes('..'), path + ' contém caminho inválido')
          assert(
            ['/', '/projetos', '/notas', '/midia-blog', '/curriculo', '/resume'].includes(url.pathname) ||
              assets.has(value) ||
              existsSync(resolve('public', '.' + local)),
            path + ' aponta para um arquivo ausente',
          )
        }
      }
      return
    }
    if (!value || typeof value !== 'object') return
    if (value !== data['projectCases.json'] && ('pt' in value || 'en' in value)) {
      for (const lang of ['pt', 'en']) {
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
  for (const group of data['technologyContent.json'].groups) {
    for (const tool of group.tools)
      assert(
        ['simple-icons', 'brand-asset', 'concept'].includes(tool.source),
        'Fonte inválida para ' + tool.name,
      )
  }
  validateProjects(data, (src, path) => {
    assert(
      typeof src === 'string' && /^\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(webp|png|jpe?g|svg|avif)$/i.test(src),
      path + ' precisa de imagem local',
    )
    check(src, 'src', path)
  })
}
