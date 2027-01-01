// Usado pelo editor local e pelos testes de criação. IDs viram URLs permanentes.
export function validProjectId(id) {
  return (
    typeof id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) && !Object.hasOwn(Object.prototype, id)
  )
}

export const pair = () => ({ pt: '', en: '' })
export const step = () => ({ label: pair(), text: pair() })
export const screenshot = () => ({ src: '', alt: pair() })
export const measure = () => ({ value: '', label: pair() })

export function createProject(id, featured = false) {
  if (!validProjectId(id)) throw Error('Use um ID como meu-projeto')
  const project = {
    id,
    name: id,
    title: pair(),
    categories: ['fullstack'],
    summary: pair(),
    stack: pair(),
    problem: pair(),
    contribution: pair(),
    links: [],
    images: [],
  }
  if (!featured) return { project: { ...project, flow: pair() } }
  return {
    project: { ...project, kind: pair(), status: pair(), images: [screenshot()] },
    detail: {
      field: pair(),
      status: pair(),
      headline: pair(),
      role: pair(),
      highlights: [step()],
      architecture: [step()],
      reference: pair(),
      measures: [],
    },
  }
}
