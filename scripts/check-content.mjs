import test from 'node:test'
import assert from 'node:assert/strict'
import { readContent, validate } from './content.mjs'

test('aceita o conteúdo publicado e uma nova ficha bilíngue', () => {
  const data = readContent()
  validate(data)
  const projects = data['projectShowcase.json']
  projects.push({ ...projects[1], id: 'exemplo' })
  validate(data)
})
for (const [description, change] of [
  ['tradução vazia', data => { data['interfaceContent.json'].hero.en.role = ' ' }],
  ['ID repetido', data => { data['projectShowcase.json'][1].id = 'autocom3' }],
  ['link não aprovado no RemoteDesk', data => data['projectShowcase.json'].find(p => p.id === 'remotedesk').links.push({href:'https://example.org'})],
  ['imagem ausente', data => { data['projectShowcase.json'][0].images[0].src = '/ausente.png' }],
  ['URL inválida', data => { data['projectShowcase.json'][0].links[0].href = 'exemplo' }],
]) {
  test('recusa ' + description, () => {
    const data = readContent()
    change(data)
    assert.throws(()=>validate(data))
  })
}
