import test from 'node:test'
import assert from 'node:assert/strict'
import { createProject } from './projects/model.mjs'
import { readContent, validate } from './content.mjs'

test('aceita o conteúdo publicado e uma nova ficha bilíngue', () => {
  const data = readContent()
  validate(data)
  const projects = data['projectShowcase.json']
  const label = { pt: 'Teste', en: 'Test' }
  data['interfaceContent.json'].projectCategories.items.push({ id: 'robotica', label })
  for (const featured of [false, true]) {
    const id = featured ? '3d-robotica' : 'exemplo'
    const { project, detail } = JSON.parse(
      JSON.stringify(createProject(id, featured), (key, value) =>
        value === '' ? (key === 'src' ? projects.find((p) => p.kind).images[0].src : 'Teste') : value,
      ),
    )
    project.categories = ['robotica']
    projects.unshift(project)
    if (detail) data['projectCases.json'][id] = detail
  }
  validate(data)
})
for (const [description, change] of [
  [
    'destaque sem estudo',
    (data) => {
      delete data['projectCases.json'].agentown
    },
  ],
  [
    'estudo órfão',
    (data) => {
      data['projectCases.json'].orfao = {}
    },
  ],
  [
    'componente sem tradução',
    (data) => {
      delete data['projectCases.json'].agentown.architecture[0].text.en
    },
  ],
  [
    'categoria desconhecida',
    (data) => {
      data['projectShowcase.json'][0].categories = ['desconhecida']
    },
  ],
  [
    'miniatura ausente',
    (data) => {
      data['projectShowcase.json'].find((p) => p.kind).images[0].thumbnail = '/ausente.webp'
    },
  ],
  [
    'variante repetida',
    (data) => {
      const variants = data['projectShowcase.json'].find((p) => p.kind).images[0].variants
      variants.push(variants[0])
    },
  ],
  [
    'link com credenciais',
    (data) => {
      data['projectShowcase.json']
        .find((p) => !p.kind)
        .links.push({ href: 'https://example@example.org', label: { pt: 'Site', en: 'Site' } })
    },
  ],
  [
    'referência inválida',
    (data) => {
      data['interfaceContent.json'].method.steps[0].project = 'ausente'
    },
  ],
  [
    'etapa sem exemplo',
    (data) => {
      data['proposalFlow.json'].pop()
    },
  ],
  [
    'tradução vazia',
    (data) => {
      data['interfaceContent.json'].hero.en.role = ' '
    },
  ],
  [
    'ID repetido',
    (data) => {
      data['projectShowcase.json'][1].id = data['projectShowcase.json'][0].id
    },
  ],
  [
    'link não aprovado no RemoteDesk',
    (data) =>
      data['projectShowcase.json']
        .find((p) => p.id === 'remotedesk')
        .links.push({ href: 'https://example.org', label: { pt: 'Site', en: 'Site' } }),
  ],
  [
    'imagem ausente',
    (data) => {
      data['projectShowcase.json'].find((p) => p.kind).images[0].src = '/ausente.png'
    },
  ],
  [
    'URL inválida',
    (data) => {
      data['projectShowcase.json'].find((p) => p.links.length).links[0].href = 'exemplo'
    },
  ],
]) {
  test('recusa ' + description, () => {
    const data = readContent()
    change(data)
    assert.throws(() => validate(data))
  })
}
