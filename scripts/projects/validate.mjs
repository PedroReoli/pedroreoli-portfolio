import assert from 'node:assert/strict'
import { validProjectId } from './model.mjs'

// Política dos produtos privados, independente dos campos alteráveis no editor.
const publicLinks = new Map([
  ['propose', ['https://propose-sable.vercel.app/', 'https://propose-sable.vercel.app/demonstracao']],
  ['agentown', ['https://agentown-theta.vercel.app/']],
  ['remotedesk', ['https://remotedesk-amber.vercel.app/', 'https://desk.reolicodeapi.com/docs/']],
  ['reoli-academy', ['https://reoli-academy.vercel.app/', 'https://reoli-academy.vercel.app/#portal']],
  ['reoli-automator', []],
])

function text(value, path) {
  assert(typeof value === 'string' && value.trim(), path + ' precisa de texto')
}

function translations(item, fields, path) {
  for (const key of fields) {
    for (const lang of ['pt', 'en']) text(item?.[key]?.[lang], path + '.' + key + '.' + lang)
  }
}

function list(value, path, required = false) {
  assert(
    Array.isArray(value) && (!required || value.length),
    path + ' precisa de uma lista' + (required ? ' preenchida' : ''),
  )
  return value
}

function checkCase(detail, id) {
  translations(detail, ['field', 'status', 'headline', 'role', 'reference'], id)
  for (const key of ['caption', 'license']) {
    if (key in detail) translations(detail, [key], id)
  }
  for (const key of ['architecture', 'highlights']) {
    list(detail[key], id + '.' + key, true).forEach((node, index) =>
      translations(node, ['label', 'text'], id + '.' + key + '[' + index + ']'),
    )
  }
  list(detail.measures, id + '.measures').forEach((metric, index) => {
    const path = id + '.measures[' + index + ']'
    translations(metric, ['label'], path)
    text(metric.value, path + '.value')
  })
}

function checkImages(project, checkAsset) {
  const { id } = project
  const paths = new Set()
  for (const key of ['phone', 'logo']) {
    if (key in project) checkAsset(project[key], id + '.' + key)
  }
  list(project.images, id + '.images', Boolean(project.kind)).forEach((image, index) => {
    const path = id + '.images[' + index + ']'
    translations(image, ['alt'], path)
    checkAsset(image.src, path)
    assert(!paths.has(image.src), path + ' repete uma imagem')
    paths.add(image.src)
    if ('thumbnail' in image) checkAsset(image.thumbnail, path + '.thumbnail')
    if ('variants' in image) {
      const sizes = new Set()
      for (const variant of list(image.variants, path + '.variants', true)) {
        checkAsset(variant.src, path + '.variants')
        assert(
          Number.isInteger(variant.width) && variant.width > 0 && !sizes.has(variant.width),
          path + ' largura inválida ou repetida',
        )
        sizes.add(variant.width)
      }
      assert(
        image.variants.some((v) => v.src === image.src),
        path + ' precisa incluir a capa original nas variantes',
      )
    }
  })
}

export function validateProjects(data, checkAsset) {
  const ui = data['interfaceContent.json']
  const categories = new Set()
  for (const item of list(ui.projectCategories.items, 'Categorias', true)) {
    assert(validProjectId(item.id) && !categories.has(item.id), 'Categoria inválida ou repetida')
    translations(item, ['label'], item.id)
    categories.add(item.id)
  }
  assert(categories.delete('todos'), 'Falta o filtro todos')
  const cases = data['projectCases.json']
  const projects = list(data['projectShowcase.json'], 'Projetos', true)
  const ids = new Set()
  for (const project of projects) {
    const { id } = project
    assert(validProjectId(id), 'ID inválido')
    assert(!ids.has(id), 'ID repetido: ' + id)
    ids.add(id)
    text(project.name, id + '.name')
    translations(project, ['title', 'stack', 'problem', 'contribution', 'summary'], id)
    for (const key of ['flow', 'note', 'evaluation', 'seoTitle']) {
      if (key in project) translations(project, [key], id)
    }
    assert(
      list(project.categories, id + '.categories', true).every((c) => categories.has(c)),
      id + ' categoria inválida',
    )
    const allowed = publicLinks.get(id)
    for (const link of list(project.links, id + '.links')) {
      translations(link, ['label'], id + '.links')
      text(link.href, id + '.href')
      assert(
        link.href.startsWith('https://') && URL.canParse(link.href),
        id + ' precisa de link HTTPS válido',
      )
      const url = new URL(link.href)
      assert(
        url.protocol === 'https:' &&
          !url.username &&
          !url.password &&
          !/^(localhost|127\.|\[::1\])/.test(url.hostname),
        id + ' precisa de link público HTTPS',
      )
      if (allowed) assert(allowed.includes(link.href), id + ' inclui destino não público')
    }
    if ('kind' in project) {
      translations(project, ['kind', 'status'], id)
      assert(Object.hasOwn(cases, id), id + ' precisa de estudo de caso')
      checkCase(cases[id], id)
    } else if (!project.links.length) {
      translations(project, ['flow'], id)
    }
    checkImages(project, checkAsset)
  }
  for (const id of publicLinks.keys())
    assert(
      projects.some((p) => p.id === id && p.kind),
      id + ' precisa continuar em destaque',
    )
  const featured = new Set(projects.filter((p) => p.kind).map((p) => p.id))
  for (const id of Object.keys(cases)) assert(featured.has(id), id + ' sem destaque correspondente')
  const flow = list(data['proposalFlow.json'], 'Exemplo do Propose', true)
  assert(
    flow.length === ui.method.steps.length,
    'Cada camada de Como desenvolvo precisa de uma etapa no exemplo',
  )
  flow.forEach((item, index) => {
    translations(item, ['title', 'text'], 'proposalFlow.' + index)
    text(item.tech, 'proposalFlow.' + index + '.tech')
  })
  for (const item of ui.method.steps)
    assert(ids.has(item.project), 'Projeto ausente em Como desenvolvo: ' + item.project)
}
