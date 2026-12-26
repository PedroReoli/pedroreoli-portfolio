import { useCompactNavigation } from '@/hooks/useCompactNavigation'
import { ProjectCover } from '@/components/projects/ProjectCover'
import { ProjectPicker } from '@/components/projects/ProjectPicker'
import projects from '@content/projectShowcase.json'
import { CaseActions } from '@/components/projects/CaseActions'
import { ProjectDemo } from './ProjectDemo'
import { useRouter } from '@/context/RouterContext'
import { SceneControls } from '@/components/common/SceneControls'
import { useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { interfaceContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useReveal } from '@/hooks/useReveal'

export function SelectedProjectsSection() {
  const { href, language } = useLanguage()
  const { navigate } = useRouter()
  const compact = useCompactNavigation()
  const sectionRef = useRef<HTMLElement>(null)
  const section = interfaceContent.selectedProjects
  const copy = section[language]
  const [current, select] = useState(0)
  useReveal(sectionRef)

  function openProject(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const { pathname, search, hash } = event.currentTarget
    navigate(pathname + search + hash)
  }

  return (
    <section ref={sectionRef} id={section.id} className="work-section section-dark">
      <div className="shell">
        <div className="scene-title" data-reveal>
          <h2>{copy.title}<em>.</em></h2>
          <SceneControls label={copy.navigation} index={current} count={projects.length} select={select} />
        </div>
        <ProjectPicker items={projects} index={current} select={select} />
        <ul className="home-projects" aria-label={copy.eyebrow}>
          {projects.map((project, index) => (
            <li
              key={project.id}
              className="home-project scene-cut"
              hidden={current !== index}
            >
              {compact && project.images.length > 0 ? <ProjectCover images={project.images} />
                : project.flow ? <div className="flow-preview">{project.flow[language].split(' → ').map((label, i) =>
                <span key={label}><small>0{i + 1}</small>{label}</span>)}</div>
                : project.id === 'falaatipica' ? <img className="case-photo" loading="lazy" src={interfaceContent.purpose.media.src} alt={interfaceContent.purpose[language].imageAlt} />
                : <ProjectDemo id={project.id} />}
              <div className="case-copy">
                <h3><a href={href('/projetos#' + project.id)} onClick={openProject}>{project.title[language]}</a></h3>
                <p className="project-card__desc">{project.summary[language]}</p>
                <CaseActions project={project} />
              </div>
            </li>
          ))}
        </ul>
        <div className="project-selector">
          {projects.map((project, index) => (
            <button key={project.id} aria-pressed={current === index} onClick={() => select(index)}>
              <span>0{index + 1}</span>{project.title[language]}
            </button>
          ))}
          <a href={href(section.morePath)} onClick={openProject}>{copy.moreAction}<ArrowUpRight size={16} /></a>
        </div>
      </div>
    </section>
  )
}
