import copy from '@content/projectCopy.json'
import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Play } from 'lucide-react'
import { featured, projectById, type Work } from '@/data/projects'
import { useLanguage } from '@/context/LanguageContext'
import { caseDetails, type CaseDetail } from '@/data/projectCases'
import { useReveal } from '@/hooks/useReveal'
import { CaseArchitecture } from '@/components/projects/CaseArchitecture'
import { CaseFilm } from '@/components/projects/CaseFilm'
import { StudyGallery } from '@/components/projects/StudyGallery'
import { ProjectViewerModal } from '@/components/projects/ProjectViewerModal'
import { ProposalExample } from '@/components/projects/ProposalExample'
import { WorkCover } from '@/components/projects/WorkCover'
import '@/styles/project-case.css'

export function ProjectCasePage({ id }: { id: string }) {
  const project = projectById(id)
  if (!project || !caseDetails[id]) return null
  return <Study key={id} project={project} detail={caseDetails[id]} />
}

function Study({ project, detail }: { project: Work; detail: CaseDetail }) {
  const { language, href, t } = useLanguage()
  const { id, images, links } = project
  const title = t(project.title)
  const [zoom, setZoom] = useState<number | null>(null)
  const article = useRef<HTMLElement>(null)
  useReveal(article)
  const next = featured[(featured.indexOf(project) + 1) % featured.length]
  const film = id === 'propose' || id === 'agentown'
  const gallery = copy.screenshots[language]
  const note = detail.caption && t(detail.caption)
  const play = copy.watchVideo[language]
  const firstLink = links[0]
  const view = firstLink && <a href={firstLink.href} target="_blank" rel="noopener noreferrer">
    {t(firstLink.label)} <ArrowUpRight size={18} />
  </a>

  return <article className="study" ref={article} data-product={id}>
    <div className="shell">
      <nav className="study-breadcrumb" aria-label={copy.projectNavigation[language]}>
        <a href={href('/projetos#' + id)}><ArrowLeft size={17} />{copy.allProjects[language]}</a>
        <span>{t(detail.field)}</span>
      </nav>
      <header className="study-stage">
        <div>
          <div className="study-status">
            {project.logo && <img width="40" height="40" src={project.logo} alt="" />}
            <span>{t(detail.status)}</span>
          </div>
          <h1>{title}<span>.</span></h1>
          <p>{t(project.summary)}</p>
          <div className="study-actions">
            {view}
            {film && <a href="#video"><Play size={16} /> {play}</a>}
            {!view && <a href="#architecture">{copy.exploreArchitecture[language]}</a>}
            {!film && images.length > 0 && <a href="#gallery">{gallery}</a>}
          </div>
        </div>
        {images.length > 0 && <div>
          <div className="study-cover">
            <WorkCover project={project} priority />
            <button onClick={() => setZoom(0)}
              aria-haspopup="dialog" aria-label={(copy.enlargeImage[language] + ' · ') + t(images[0].alt)}>
              <Maximize2 size={18} />
            </button>
          </div>
          {note && <small>{note}</small>}
        </div>}
      </header>
      <section className="study-intro">
        <div>
          <h2>{t(detail.headline)}</h2>
          <span className="study-label">{copy.myRole[language]} · Pedro Reoli</span>
          <p>{t(detail.role)}</p>
        </div>
        <div>
          <h3>{copy.theProblem[language]}</h3>
          <p>{t(project.problem)}</p>
          <h3>{copy.solution[language]}</h3>
          <p>{t(project.contribution)}</p>
        </div>
      </section>

      {id === 'agentown' && <CaseFilm key={language} id={id} title={title} />}

      <section className="study-decisions">
        <h2>{copy.engineeringDecisions[language]}</h2>
        <ol>{detail.highlights.map((item, index) => <li key={index} data-reveal>
          <span className="study-label">0{index + 1}</span><h3>{t(item.label)}</h3><p>{t(item.text)}</p>
        </li>)}</ol>
      </section>

      {id === 'propose' && <ProposalExample />}
      <CaseArchitecture id={id} nodes={detail.architecture} />

      <section className="study-record" data-reveal>
        <div className="study-label">{t(detail.reference)}</div>
        {detail.measures.length > 0 && <dl>{detail.measures.map(({value, label}) =>
          <div key={label.pt}><dt>{t(label)}</dt><dd>{value}</dd></div>)}</dl>}
        <h2>{copy.technology[language]}</h2>
        <ul>{t(project.stack).split(' · ').map(tool => <li key={tool}>{tool}</li>)}</ul>
      </section>

      {images.length > 0 && <StudyGallery images={images} heading={gallery} onZoom={setZoom} />}
      <ProjectViewerModal images={images} index={zoom} onChange={setZoom} />

      {id === 'propose' && <CaseFilm key={language} id={id} title={title} />}
      <div className="study-exit">
        <div className="study-actions">
          {view}
          {links.slice(1).map(link => <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
            {t(link.label)} <ArrowUpRight size={18} />
          </a>)}
        </div>
        {detail.license && <span>{t(detail.license)}</span>}
      </div>
      <a className="study-next" href={href('/projetos/' + next.id)}>
        <span className="study-label">{copy.nextProject[language]}</span>
        <strong>{t(next.title)} <ArrowRight aria-hidden="true" /></strong>
      </a>
    </div>
  </article>
}
