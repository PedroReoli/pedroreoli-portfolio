import labels from '@content/labels.json'
import { useRef, useState } from 'react'
import { Images, X } from 'lucide-react'
import { homeContent, interfaceContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useScrollSteps } from '@/hooks/useScrollSteps'
import { SceneControls } from '@/components/common/SceneControls'

import projects from '@content/projectShowcase.json'
import { ProjectViewerModal } from '@/components/projects/ProjectViewerModal'

const adminScreens = projects.find(project => project.id === 'autocom3')?.images.filter(image => image.src.includes('/admin-')) ?? []

export function ExperienceSection() {
  const { language } = useLanguage()
  const [screen, setScreen] = useState<number | null>(null)
  const detailsRef = useRef<HTMLDialogElement>(null)
  const section = interfaceContent.experience
  const copy = section[language]
  const items = homeContent.experienceItems
  const { ref, panel, current, select, swipe } = useScrollSteps(items.length)
  const selected = items[current]

  return (
    <section ref={ref} {...swipe} data-scroll-steps id={section.id} className="experience-section">
      <div ref={panel} className="shell" data-reveal>
        <div className="scene-title">
          <h2>{copy.title}</h2>
          <SceneControls label={copy.chaptersLabel} index={current} count={items.length} select={select}/>
        </div>
        <div className="experience-dates">
          {items.map((item, index) => (
            <button key={item.period.pt} data-experience-date aria-pressed={current === index}
              onClick={() => select(index)}>
              {item.period[language].split(' / ')[0]}
            </button>
          ))}
        </div>
        <ol className="timeline-v" aria-label={copy.chaptersLabel}>
          {items.map((item, index) => (
            <li className="timeline-v__item" key={item.period.pt} hidden={current !== index}>
              <article className="timeline-card">
                <header className="timeline-card__heading scene-cut">
                  <span aria-hidden="true" className="timeline-year">{item.period.pt.slice(4,8)}</span>
                  <p className="timeline-v__period">{item.period[language]}</p>
                  <h3>{item.company}</h3>
                  <h4>{item.role[language]}</h4>
                </header>
                <div className="timeline-copy scene-cut">
                  <p className="timeline-card__desc">{item.description[language]}</p>
                  <ul className="timeline-card__highlights">
                    {item.highlights[language].map(highlight => <li key={highlight}>{highlight}</li>)}
                  </ul>
                  <div className="timeline-actions">
                    <button className="timeline-card__more" type="button" aria-haspopup="dialog" onClick={() => detailsRef.current?.showModal()}>
                      {labels.details[language]} ↗
                    </button>
                    {item.company === 'Autocom3 Tecnologia' && adminScreens.length > 0 &&
                      <button className="timeline-card__more" type="button" aria-haspopup="dialog" onClick={() => setScreen(0)}>
                        <Images size={16} aria-hidden="true" /> {language === 'pt' ? 'Ver painel' : 'View dashboard'}
                      </button>}
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
      {screen !== null && <ProjectViewerModal images={adminScreens} index={screen} onChange={setScreen} />}
      <dialog className="timeline-details" ref={detailsRef} aria-labelledby="timeline-details-title">
        <div className="timeline-details__header">
          <h3 id="timeline-details-title">{selected.company}</h3>
          <button type="button" onClick={() => detailsRef.current?.close()} aria-label={labels.closeDetails[language]}><X size={20} aria-hidden="true" /></button>
        </div>
        <p>{selected.role[language]}</p>
        <ul>
          {selected.highlights[language].map(text => <li key={text}>{text}</li>)}
          {selected.details?.map(detail => <li key={detail.pt}>{detail[language]}</li>)}
        </ul>
      </dialog>
    </section>
  )
}
