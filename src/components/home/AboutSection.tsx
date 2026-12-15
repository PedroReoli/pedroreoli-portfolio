import { useRef, useState } from 'react'
import { interfaceContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useReveal } from '@/hooks/useReveal'
import { SceneControls } from '@/components/common/SceneControls'

export function AboutSection() {
  const { language } = useLanguage()
  const ref = useRef<HTMLElement>(null)
  const [current, select] = useState(0)
  const about = interfaceContent.about
  const copy = about[language]
  useReveal(ref)
  const groups = [about.stats.slice(0, 4), about.stats.slice(4)]
  return (
    <section ref={ref} id={about.id} className="about">
      <div className="shell about__shell" data-reveal>
        <div className="section-kicker"><p>{copy.eyebrow}</p><p>{copy.location}</p></div>
        <div className="about__center">
          <h2 className="about__heading">{copy.title}</h2>
          <p className="about__summary">{copy.summary}</p>
        </div>
        <div className="about__metrics" role="region" aria-label={copy.statsLabel}>
          {groups.map((group, index) => (
            <div className="stats-grid scene-cut" data-scroll-chapter key={group[0].value} hidden={current !== index}>
              {group.map(stat => (
                <div key={stat.value}><strong>{stat.value}</strong><span>{stat[language]}</span></div>
              ))}
            </div>
          ))}
        </div>
        <SceneControls index={current} count={groups.length} label={copy.statsLabel} select={select} />
      </div>
    </section>
  )
}
