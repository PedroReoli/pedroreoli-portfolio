import { useRef, useState, useSyncExternalStore } from 'react'
import { ArrowUpRight, Maximize2, Minus, Plus, X } from 'lucide-react'
import projects from '@content/projectShowcase.json'
import { interfaceContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useRouter } from '@/context/RouterContext'
import { SceneControls } from '@/components/common/SceneControls'
import { SEO } from '@/components/common/SEO'
import { ProjectDemo } from '@/components/home/ProjectDemo'
import { ProjectViewerModal } from '@/components/projects/ProjectViewerModal'
import '@/styles/projects-page.css'

type Project = typeof projects[number]

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  window.addEventListener('popstate', onChange)
  return () => {
    window.removeEventListener('hashchange', onChange)
    window.removeEventListener('popstate', onChange)
  }
}

const getHash = () => window.location.hash.slice(1)

function Preview({ project }: { project: Project }) {
  const { language } = useLanguage()
  const [index, setIndex] = useState<number | null>(null)
  const { images, id } = project
  if (images.length) return (
    <>
      <button className="work-cover" aria-haspopup="dialog" onClick={() => setIndex(0)}>
        <img src={images[0].src} alt={images[0].alt[language]} />
        <span><Maximize2 size={16} />{language === 'pt' ? 'Abrir galeria' : 'Open gallery'} · {images.length}</span>
      </button>
      <ProjectViewerModal images={images} index={index} onChange={setIndex} />
    </>
  )
  if (id === 'achilles' || id === 'argos') return <ProjectDemo id={id} />

  return (
    <div aria-hidden="true" className="work-art" data-project={id}>
      <svg viewBox="-320 -200 640 400" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor">
        {Array.from({ length: 50 }, (_, i) => (
          <ellipse key={i} cx={i * 3} rx={100 + i * 4} ry={54 + i * 2} transform={`rotate(${i * 3})`} />
        ))}
      </svg>
      <span>{project.name}</span>
    </div>
  )
}

function Details({ project }: { project: Project }) {
  const { language } = useLanguage()
  const dialog = useRef<HTMLDialogElement>(null)
  const pt = language === 'pt'
  return (
    <>
      <button className="work-more" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        {pt ? 'Ver detalhes' : 'View details'} <ArrowUpRight size={17} />
      </button>
      <dialog className="work-details" ref={dialog} aria-labelledby="work-title">
        <button onClick={() => dialog.current?.close()} aria-label={pt ? 'Fechar' : 'Close'}><X /></button>
        <h3 id="work-title">{project.name}</h3>
        <p>{project.contribution[language]}</p>
        {project.evaluation && <p>{project.evaluation[language]}</p>}
        {project.note && <p>{project.note[language]}</p>}
        {project.links.map(link => (
          <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer"
            aria-label={link.label[language] + (pt ? ' (abre em nova aba)' : ' (opens in a new tab)')}>
            {link.label[language]} <ArrowUpRight size={17} />
          </a>
        ))}
      </dialog>
    </>
  )
}

export function ProjectsPage() {
  const { language } = useLanguage()
  const { searchParams, setSearchParam } = useRouter()
  const hash = useSyncExternalStore(subscribe, getHash)
  const categories = interfaceContent.projectCategories
  const type = searchParams.get('tipo')
  const linked = projects.find(p => hash === p.id || hash.startsWith(p.id + '-'))
  const filter = categories.items.find(item => item.id === type)?.id
  const category = filter ?? linked?.categories[0] ?? (type === 'gerais' ? 'clientes' : 'corporativo')
  const list = projects.filter(p => p.categories.includes(category))
  const active = list.find(p => p === linked) ?? list[0]

  return (
    <div className="work-page">
      <SEO pageKey="projects" />
      <div className="shell">
        <header>
          <h1>{interfaceContent.projectsPage[language].title}<span aria-hidden="true">.</span></h1>
          <div role="group" aria-label={categories.label[language]}>
            {categories.items.map(item => (
              <button key={item.id} aria-pressed={category === item.id}
                onClick={() => setSearchParam('tipo', item.id)}>{item.label[language]}</button>
            ))}
          </div>
        </header>
        <div className="work-display">
          <div className="work-preview scene-cut" key={active.id}><Preview project={active} /></div>
          <div className="work-list">
            <div className="work-switch">
              <strong>{active.name}</strong>
              <SceneControls label={interfaceContent.projectsPage[language].title}
                index={list.indexOf(active)} count={list.length}
                select={index => { window.location.hash = list[index].id }} />
            </div>
            {list.map(project => (
              <article key={project.id} aria-labelledby={'title-' + project.id}>
                <h2 id={'title-' + project.id}>
                  <a href={'#' + project.id} aria-current={active === project ? 'true' : undefined}>
                    {project.name}{active === project ? <Minus size={20} /> : <Plus size={20} />}
                  </a>
                </h2>
                {active === project && (
                  <div className="scene-cut">
                    <p>{project.summary[language]}</p>
                    <Details project={project} />
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
