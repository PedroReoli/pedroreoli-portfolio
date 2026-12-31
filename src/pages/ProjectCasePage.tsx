import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Play } from 'lucide-react'
import projects from '@content/projectShowcase.json'
import { useLanguage } from '@/context/LanguageContext'
import { caseDetails, type CaseDetail } from '@/data/projectCases'
import { useReveal } from '@/hooks/useReveal'
import { CaseArchitecture } from '@/components/projects/CaseArchitecture'
import { CaseFilm } from '@/components/projects/CaseFilm'
import { StudyGallery } from '@/components/projects/StudyGallery'
import { ProjectViewerModal } from '@/components/projects/ProjectViewerModal'
import { ProposalExample } from '@/components/projects/ProposalExample'
import { WorkCover, type Work } from '@/components/projects/WorkCover'
import '@/styles/project-case.css'

export function ProjectCasePage({ id }: { id: string }) {
  const project = projects.find(item => item.id === id)
  if (!project || !caseDetails[id]) return null
  return <Study key={id} project={project} detail={caseDetails[id]} />
}

function Study({ project, detail }: { project: Work; detail: CaseDetail }) {
  const { language, href, t } = useLanguage()
  const en = language === 'en'
  const { id, images, links } = project
  const title = t(project.title)
  const [zoom, setZoom] = useState<number | null>(null)
  const article = useRef<HTMLElement>(null)
  useReveal(article)
  const all = projects.filter(item => caseDetails[item.id])
  const next = all[(all.indexOf(project) + 1) % all.length]
  const film = id === 'propose' || id === 'agentown'
  const gallery = en ? 'Screenshots' : 'Galeria'
  const note = id === 'reoli-automator'
    ? (en ? 'The screenshots use fictional profiles.' : 'As capturas usam perfis fictícios.')
    : id === 'remotedesk'
      ? (en ? 'Interface shown in a simulated test environment.' : 'Interface em ambiente de teste com sessão simulada.')
      : null
  const play = en ? 'Watch video' : 'Assistir ao vídeo'
  const firstLink = links[0]
  const view = firstLink && <a href={firstLink.href} target="_blank" rel="noopener noreferrer">
    {t(firstLink.label)} <ArrowUpRight size={18} />
  </a>

  return <article className="study" ref={article} data-product={id}>
    <div className="shell">
      <nav className="study-breadcrumb" aria-label={en ? 'Project navigation' : 'Navegação do projeto'}>
        <a href={href('/projetos#' + id)}><ArrowLeft size={17} />{en ? 'All projects' : 'Todos os projetos'}</a>
        <span>{t(detail.field)}</span>
      </nav>
      <header className="study-stage">
        <div>
          <div className="study-status">
            {id !== 'reoli-automator' && <img width="40" height="40" src={`/images/work/${id}/logo.svg`} alt="" />}
            <span>{t(detail.status)}</span>
          </div>
          <h1>{title}<span>.</span></h1>
          <p>{t(project.summary)}</p>
          <div className="study-actions">
            {view}
            {film && <a href="#video"><Play size={16} /> {play}</a>}
            {!view && <a href="#architecture">{en ? 'Explore architecture' : 'Explorar arquitetura'}</a>}
            {!film && images.length > 0 && <a href="#gallery">{gallery}</a>}
          </div>
        </div>
        {images.length > 0 && <div>
          <div className="study-cover">
            <WorkCover project={project} priority />
            <button onClick={() => setZoom(0)}
              aria-haspopup="dialog" aria-label={(en ? 'Enlarge image · ' : 'Ampliar imagem · ') + t(images[0].alt)}>
              <Maximize2 size={18} />
            </button>
          </div>
          {note && <small>{note}</small>}
        </div>}
      </header>
      <section className="study-intro">
        <div>
          <h2>{t(detail.headline)}</h2>
          <span className="study-label">{en ? 'My role' : 'Minha atuação'} · Pedro Reoli</span>
          <p>{t(detail.role)}</p>
        </div>
        <div>
          <h3>{en ? 'The problem' : 'O problema'}</h3>
          <p>{t(project.problem)}</p>
          <h3>{en ? 'What I built' : 'O que desenvolvi'}</h3>
          <p>{t(project.contribution)}</p>
        </div>
      </section>

      {id === 'agentown' && <CaseFilm key={language} id={id} title={title} />}

      <section className="study-decisions">
        <h2>{en ? 'Engineering decisions' : 'Decisões de engenharia'}</h2>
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
        <h2>{en ? 'Technology' : 'Tecnologias'}</h2>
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
        <span>{en ? 'Proprietary software · Private source' : 'Software proprietário · Código privado'}</span>
      </div>
      <a className="study-next" href={href('/projetos/' + next.id)}>
        <span className="study-label">{en ? 'Next project' : 'Próximo projeto'}</span>
        <strong>{t(next.title)} <ArrowRight aria-hidden="true" /></strong>
      </a>
    </div>
  </article>
}
