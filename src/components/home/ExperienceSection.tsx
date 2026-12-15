import { useRef, useState } from 'react'
import { X } from 'lucide-react'
import { homeContent, interfaceContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useReveal } from '@/hooks/useReveal'
import { SceneControls } from '@/components/common/SceneControls'

export function ExperienceSection() {
  const { language } = useLanguage()
  const ref = useRef<HTMLElement>(null)
  const detailsRef = useRef<HTMLDialogElement>(null)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const section = interfaceContent.experience
  const copy = section[language]
  const items = homeContent.experienceItems
  const selected = items[selectedIndex]
  useReveal(ref)

  return (
    <section ref={ref} id={section.id} className="experience-section">
      <div className="shell" data-reveal>
        <div className="scene-title">
          <h2>{copy.title}</h2>
          <SceneControls label={copy.chaptersLabel} index={selectedIndex} count={items.length} select={setSelectedIndex}/>
        </div>
        <div className="experience-dates">
          {items.map((item, index) => (
            <button key={item.period.pt} data-experience-date aria-pressed={selectedIndex === index}
              onClick={() => setSelectedIndex(index)}>
              {item.period[language].split(' / ')[0]}
            </button>
          ))}
        </div>
        <ol className="timeline-v" aria-label={copy.chaptersLabel}>
          {items.map((item, index) => (
            <li className="timeline-v__item" key={item.period.pt} hidden={selectedIndex !== index}>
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
                  <button className="timeline-card__more" type="button" aria-haspopup="dialog" onClick={() => detailsRef.current?.showModal()}>
                    {language === 'pt' ? 'Ver mais detalhes' : 'See more details'} ↗
                  </button>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
      <dialog className="timeline-details" ref={detailsRef} aria-labelledby="timeline-details-title">
        <div className="timeline-details__header">
          <h3 id="timeline-details-title">{selected.company}</h3>
          <button type="button" onClick={() => detailsRef.current?.close()} aria-label={language === 'pt' ? 'Fechar detalhes' : 'Close details'}><X size={20} aria-hidden="true" /></button>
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
