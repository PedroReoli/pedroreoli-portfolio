import { ArrowDown, ArrowUpRight } from 'lucide-react'
import projects from '@content/projectShowcase.json'
import { QuickLook, SpotGallery } from './SpotGallery'
import { WorkTags } from '@/components/projects/WorkCover'
import { SceneControls } from '@/components/common/SceneControls'
import { interfaceContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useScrollSteps } from '@/hooks/useScrollSteps'

const featured = projects.filter(p => p.kind)
export function SelectedProjectsSection() {
  const { language, href } = useLanguage()
  const section = interfaceContent.selectedProjects
  const copy = section[language]
  const { ref, panel, current, select, swipe } = useScrollSteps(featured.length)
  const pt = language === 'pt'
  return (
    <section ref={ref} {...swipe} id={section.id} data-scroll-steps="" className="spotlight" data-product={featured[current].id}>
      <div ref={panel} className="shell">
        <div className="spot-head">
          <h2>{copy.title}<em>.</em></h2>
          <SceneControls label={copy.navigation} index={current} count={featured.length} select={select}/>
        </div>
        <ul aria-label={copy.eyebrow}>
          {featured.map((project, index) => {
            const path = href('/projetos/' + project.id)
            const link = project.links[0]
            return <li key={project.id} hidden={index !== current} className="spot-slide">
              {index === current && <SpotGallery project={project}/>}
              <div className="spot-copy">
                <div className="product-type">{project.kind?.[language]}</div>
                <h3><a href={path}>{project.title[language]}</a></h3>
                <p>{project.summary[language]}</p>
                <WorkTags project={project}/>
                <div className="product-ctas">
                  <a href={path}>{pt ? 'Ver case' : 'View case'} <ArrowUpRight size={18}/></a>
                  {index === current && <QuickLook project={project}/>}
                  {link && <a href={link.href} target="_blank" rel="noreferrer">{link.label[language]} ↗</a>}
                </div>
              </div>
            </li>
          })}
        </ul>
        <div className="spot-foot">
          <div className="spot-track">{featured.map((p,i) => <button key={p.id} onClick={() => select(i)} aria-pressed={current === i}>{p.name}</button>)}</div>
          <div className="project-selector"><a href={href('/projetos')}>{pt ? 'Todos os projetos' : 'All projects'} ↗</a></div>
          <a className="skip-work" href="#sobre">{pt ? 'Pular' : 'Skip'} <ArrowDown size={15}/></a>
        </div>
      </div>
    </section>
  )
}
