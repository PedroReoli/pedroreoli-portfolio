import { createProject, pair, screenshot, step, measure, validProjectId } from './projects/model.mjs'

const $ = (id) => document.getElementById(id)
const frame = document.querySelector('iframe')
const message = (text) => ($('status').textContent = text)
const { data, revision: initial } = await (await fetch('/__content')).json()
let revision = initial,
  dirty = false
const mark = () => {
  dirty = true
  message('Alterações pendentes')
}
window.onbeforeunload = (e) => {
  if (dirty) {
    e.preventDefault()
    e.returnValue = true
  }
}
const uploads = new Set()
const projects = data['projectShowcase.json']
function updateRoutes() {
  const route = $('route')
  const selected = route.value
  route.querySelectorAll('[data-study]').forEach((option) => option.remove())
  for (const p of projects) {
    const option = new Option(p.title.pt || p.id, '/projetos/' + p.id)
    option.dataset.study = ''
    route.add(option)
  }
  route.value = selected
}
updateRoutes()
const ui = data['interfaceContent.json']
const sections = {
  'Início · Hero': ui.hero,
  'Página de projetos': ui.projectsPage,
  'Textos dos projetos': data['projectCopy.json'],
  'Filtros dos projetos': ui.projectCategories,
  Sobre: ui.about,
  Projetos: projects,
  'Estudos de caso': data['projectCases.json'],
  'Como desenvolvo': ui.method,
  'Exemplo do Propose': data['proposalFlow.json'],
  Trajetória: data['homeContent.json'],
  Tecnologias: data['technologyContent.json'],
  Currículo: ui.resume,
  'Botões e datas': data['labels.json'],
  'Demonstração Autocom3': data['projectsContent.json'].corporateProjectImages,
  'Mídia e publicações': data['mediaContent.json'],
  'Produção técnica': data['technicalProductionContent.json'],
  'Site e contatos': data['siteContent.json'],
  'Interface completa': ui,
  Demonstrações: data['demos.json'],
}
for (const name of Object.keys(sections)) $('area').add(new Option(name, name))
function add(parent, tag, text) {
  const node = document.createElement(tag)
  if (text != null) node.textContent = text
  parent.append(node)
  return node
}
async function send(body) {
  const response = await fetch('/__content', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, revision }),
  })
  const result = await response.json()
  if (!response.ok) throw Error(result.error)
  return result
}
function upload(parent, kind, apply) {
  const pdf = kind !== 'image'
  const input = add(
    add(parent, 'label', pdf ? 'Substituir PDF ' + kind : 'Imagem em WebP, PNG ou JPEG'),
    'input',
  )
  input.type = 'file'
  input.accept = pdf ? 'application/pdf' : 'image/*'
  input.onchange = async () => {
    const file = input.files[0]
    if (!file) return
    try {
      if (file.size > 11000000) throw Error('Use um arquivo de até 11 MB')
      const reader = new FileReader()
      const encoded = await new Promise((ok, fail) => {
        reader.onload = () => ok(reader.result.split(',')[1])
        reader.onerror = fail
        reader.readAsDataURL(file)
      })
      const { url } = await send({ action: 'upload', kind, file: encoded })
      uploads.add(url)
      apply(url)
      mark()
      message(file.name + ' pronto para salvar')
    } catch (e) {
      message(e.message)
    }
  }
}
const cases = data['projectCases.json']
const newIds = new Set()
const projectFields = {
  title: 'Título',
  seoTitle: 'Título para buscas e compartilhamento',
  summary: 'Resumo',
  kind: 'Tipo do produto',
  categories: 'Filtros',
  stack: 'Tecnologias separadas por ·',
  problem: 'Problema',
  contribution: 'Minha contribuição',
  status: 'Status',
  flow: 'Etapas separadas por →',
  note: 'Observação',
  evaluation: 'Resultado',
  images: 'Imagens',
  links: 'Links públicos',
  alt: 'Descrição da imagem',
  label: 'Rótulo',
  field: 'Área',
  role: 'Meu papel',
  headline: 'Título do estudo',
  reference: 'Versão ou referência',
  highlights: 'Decisões de engenharia',
  architecture: 'Componentes da arquitetura',
  measures: 'Indicadores',
  text: 'Descrição',
  license: 'Licença',
  caption: 'Legenda',
}

function fieldName(obj, key) {
  if (obj === cases) return 'Estudo de caso · ' + key
  if (['Projetos', 'Estudos de caso'].includes($('area').value) && Object.hasOwn(projectFields, key))
    return projectFields[key]
  return key
}

function newProject(featured) {
  const id = prompt('ID permanente para a URL. Exemplo: meu-projeto')
  if (!id) return
  if (!validProjectId(id) || projects.some((p) => p.id === id)) return message('ID inválido ou repetido')
  const { project, detail } = createProject(id, featured)
  newIds.add(id)
  projects.push(project)
  if (detail) cases[id] = detail
  updateRoutes()
  $('route').value = '/projetos/' + id
  mark()
  draw(projects.length - 1)
}

function changeField(obj, key, value) {
  if (key === 'src' && obj.src !== value) {
    // A miniatura e as resoluções anteriores pertencem à imagem substituída.
    delete obj.thumbnail
    delete obj.variants
    if (obj.srcSet) obj.srcSet = value
  }
  obj[key] = value
  mark()
}

function editCollection(box, items, factory, label) {
  const refresh = () => {
    box.querySelectorAll(':scope > details').forEach((child) => child.remove())
    items.forEach((_, index) => {
      render(box, items, String(index))
      const row = box.lastElementChild
      add(row, 'button', 'Remover item').onclick = () => {
        if (!confirm('Remover este item do rascunho?')) return
        items.splice(index, 1)
        mark()
        refresh()
      }
    })
  }
  add(box, 'button', label).onclick = () => {
    items.push(factory())
    mark()
    refresh()
    box.lastElementChild.open = true
  }
  refresh()
}

function render(parent, obj, key) {
  const value = obj[key]
  if (value == null) return
  if (typeof value !== 'object') {
    if (typeof value !== 'string') return
    const field = add(
      add(parent, 'label', key === 'pt' ? 'Português' : key === 'en' ? 'English' : key),
      'textarea',
    )
    field.value = value
    field.rows = Math.min(10, Math.max(1, Math.ceil(value.length / 32)))
    field.readOnly =
      ['id', 'icon', 'source', 'number', 'srcSet'].includes(key) ||
      (obj === projects.find((p) => p.id === 'autocom3')?.images[0] && key === 'src')
    field.oninput = () => changeField(obj, key, field.value)
    if (!field.readOnly && key === 'src' && (!value || /\.(png|jpe?g|webp)$/i.test(value)))
      upload(parent, 'image', (url) => changeField(obj, key, (field.value = url)))
    return
  }
  if ('src' in obj && (key === 'variants' || key === 'thumbnail')) return
  const box = add(parent, 'details')
  const title = value.title?.pt || value.name || value.company || value.alt?.pt
  add(
    box,
    'summary',
    Array.isArray(obj)
      ? Number(key) + 1 + ' · ' + (typeof title === 'string' ? title : 'Item')
      : fieldName(obj, key),
  )
  if (obj === projects) {
    if (newIds.has(value.id)) {
      add(box, 'button', 'Descartar novo projeto').onclick = () => {
        if (!confirm('Descartar a ficha ainda não salva?')) return
        projects.splice(Number(key), 1)
        delete cases[value.id]
        newIds.delete(value.id)
        $('route').value = '/projetos'
        updateRoutes()
        draw()
        show()
      }
    }
    for (const delta of [-1, 1]) {
      const b = add(box, 'button', delta < 0 ? '↑ Subir' : '↓ Descer')
      const i = +key + delta
      b.disabled = i < 0 || i >= projects.length
      b.onclick = () => {
        projects.splice(i, 0, ...projects.splice(+key, 1))
        mark()
        draw(i)
      }
    }
    if (value.kind)
      add(
        box,
        'p',
        'Destaque na home. Preencha também o estudo de caso ao final da ficha. A primeira imagem é a capa.',
      )
  }
  if (key === 'images' && projects.includes(obj))
    return editCollection(box, value, screenshot, 'Adicionar imagem')
  if (key === 'links' && projects.includes(obj) && obj.id !== 'reoli-automator') {
    return editCollection(box, value, () => ({ href: '', label: pair() }), 'Adicionar link')
  }
  if (Object.values(cases).includes(obj)) {
    if (key === 'architecture') return editCollection(box, value, step, 'Adicionar componente')
    if (key === 'highlights') return editCollection(box, value, step, 'Adicionar decisão')
    if (key === 'measures') return editCollection(box, value, measure, 'Adicionar indicador')
  }
  if (key === 'categories' && projects.includes(obj)) {
    for (const { id: category, label } of ui.projectCategories.items) {
      if (category === 'todos') continue
      const input = add(add(box, 'label', label.pt), 'input')
      input.type = 'checkbox'
      input.checked = value.includes(category)
      input.onchange = () => {
        if (input.checked) value.push(category)
        else value.splice(value.indexOf(category), 1)
        mark()
      }
    }
    return
  }
  if (typeof value.pt === 'string') {
    box.open = true
    const row = add(box, 'div')
    row.className = 'pair'
    for (const lang of ['pt', 'en']) render(row, value, lang)
  } else for (const child of Object.keys(value)) render(box, value, child)
  if (obj === projects && value.kind) render(box, cases, value.id)
}
function draw(open) {
  const root = $('fields'),
    section = sections[$('area').value]
  root.replaceChildren()
  if (section === ui.resume) {
    for (const lang of ['PT', 'EN']) upload(root, lang, () => {})
    render(root, data['labels.json'], 'updated')
  }
  if (section === ui.projectCategories) {
    add(root, 'button', 'Novo filtro').onclick = () => {
      const id = prompt('Identificador do filtro. Exemplo: robotica')
      if (!id) return
      const { items } = ui.projectCategories
      if (!validProjectId(id) || items.some((item) => item.id === id))
        return message('ID inválido ou repetido')
      items.push({ id, label: pair() })
      mark()
      draw()
      const list = root.lastElementChild
      list.open = true
      list.lastElementChild.open = true
      list.lastElementChild.scrollIntoView()
    }
  }
  if (section === projects) {
    add(root, 'button', 'Novo projeto').onclick = () => newProject(false)
    add(root, 'button', 'Novo destaque').onclick = () => newProject(true)
    add(
      root,
      'p',
      'Projeto simples para o catálogo ou destaque com capa, galeria e estudo de caso. Preencha PT e EN.',
    )
  }
  for (const key of Object.keys(section)) render(root, section, key)
  if (open != null) {
    const box = root.querySelectorAll(':scope > details')[open]
    box.open = true
    box.scrollIntoView()
  }
}
function resize() {
  const [w, h] = $('size').value.split('x').map(Number)
  frame.width = w
  frame.height = h
  frame.style.transform =
    'scale(' + Math.min(1, $('screen').clientWidth / w, $('screen').clientHeight / h) + ') translateX(-50%)'
}
function show() {
  frame.src =
    ($('lang').value + ($('route').value === '/' ? '' : $('route').value) || '/') + '?v=' + Date.now()
}
$('area').onchange = () => draw()
$('lang').onchange = $('route').onchange = show
$('size').onchange = resize
new ResizeObserver(resize).observe($('screen'))
for (const action of ['save', 'preview'])
  $(action).onclick = async () => {
    try {
      document.querySelector('aside').inert = true
      $('save').disabled = $('preview').disabled = true
      revision = (await send({ action, data, uploads: [...uploads] })).revision
      if (action === 'save') {
        dirty = false
        uploads.clear()
        newIds.clear()
        draw()
      }
      message(action === 'save' ? 'Salvo localmente' : 'Prévia validada')
      updateRoutes()
      show()
    } catch (e) {
      message(e.message)
    } finally {
      document.querySelector('aside').inert = false
      $('save').disabled = $('preview').disabled = false
    }
  }
draw()
resize()
show()
