import labels from '@content/labels.json'
import { useSwipeSteps } from '@/hooks/useSwipeSteps'
import { CaseActions } from '@/components/projects/CaseActions'
import { useState, useSyncExternalStore } from 'react'
import { Maximize2, Minus, Plus } from 'lucide-react'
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
        {id !== 'autocom3' ? <img src={images[0].src} alt={images[0].alt[language]} /> :
        <img src="/images/autocom3-1280.webp"  width="1920" height="1080" fetchPriority="high"
          srcSet="/images/autocom3-480.webp 480w, /images/autocom3-800.webp 800w, /images/autocom3-1280.webp 1280w, /images/autocom3-1920.webp 1920w"
          sizes="(max-width: 760px) 92vw, min(55vw, 760px)" alt={images[0].alt[language]} />}
        <span><Maximize2 size={16} />{labels.gallery[language]} · {images.length}</span>
      </button>
      <ProjectViewerModal images={images} index={index} onChange={setIndex} />
    </>
  )
  if (id === 'achilles' || id === 'argos') return <ProjectDemo id={id} />

  if (project.flow) return <div className="flow-preview">{project.flow[language].split(' → ').map((label, index) =>
    <span key={label}><small>0{index + 1}</small>{label}</span>)}</div>
  return (
    <div aria-hidden="true" className="work-art" data-project={id}>
      <svg viewBox="-320 -200 640 400" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor">
        {Array.from({ length: 50 }, (_, i) => (
          <ellipse key={i} cx={i * 3} rx={100 + i * 4} ry={54 + i * 2} transform={`rotate(${i * 3})`} />
        ))}
      </svg>
      <span>{project.title[language]}</span>
    </div>
  )
}

export function ProjectsPage() {
  const { language } = useLanguage()
  const { searchParams, setSearchParam } = useRouter()
  const hash = useSyncExternalStore(subscribe, getHash, () => '')
  const categories = interfaceContent.projectCategories
  const type = searchParams.get('foco') ?? searchParams.get('tipo')
  const linked = projects.find(p => hash === p.id || hash.startsWith(p.id + '-'))
  const filter = categories.items.find(item => item.id === type)?.id
  const category = filter ?? (type && linked ? linked.categories[0] : 'todos')
  const list = projects.filter(p => category === 'todos' || p.categories.includes(category))
  const active = list.find(p => p === linked) ?? list[0]
  const select = (index: number) => { window.location.hash = list[index].id }
  const swipe = useSwipeSteps(list.indexOf(active), list.length, select)

  return (
    <div className="work-page">
      <SEO pageKey="projects" />
      <div className="shell">
        <header>
          <h1>{interfaceContent.projectsPage[language].title}<span aria-hidden="true">.</span></h1>
          <div role="group" aria-label={categories.label[language]}>
            {categories.items.map(item => (
              <button key={item.id} aria-pressed={category === item.id}
                onClick={() => setSearchParam('foco', item.id)}>{item.label[language]}</button>
            ))}
          </div>
        </header>
        <div className="work-display" {...swipe}>
          <div className={active === projects[0] ? 'work-preview' : 'work-preview scene-cut'} key={active.id}><Preview project={active} /></div>
          <div className="work-list">
            <div className="work-switch">
              <strong>{active.title[language]}</strong>
              <SceneControls label={interfaceContent.projectsPage[language].title}
                index={list.indexOf(active)} count={list.length}
                select={select} />
            </div>
            {list.map(project => (
              <article key={project.id} aria-labelledby={'title-' + project.id}>
                <h2 id={'title-' + project.id}>
                  <a href={'#' + project.id} aria-current={active === project ? 'true' : undefined}>
                    {project.title[language]}{active === project ? <Minus size={20} /> : <Plus size={20} />}
                  </a>
                </h2>
                <div className="scene-cut" hidden={active !== project}>
                  <p>{project.summary[language]}</p>
                  <CaseActions project={project} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
