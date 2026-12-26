import { interfaceContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useScrollSteps } from '@/hooks/useScrollSteps'
import { SceneControls } from '@/components/common/SceneControls'

export function AboutSection() {
  const { language } = useLanguage()
  const about = interfaceContent.about
  const copy = about[language]
  const groups = [about.stats.slice(0, 4), about.stats.slice(4)]

  const { ref, panel, current, select, compact } = useScrollSteps(groups.length)

  return (
    <section ref={ref} data-scroll-steps id={about.id} className="about">
      <div ref={panel} className="shell about__shell" data-reveal>
        <div className="section-kicker"><p>{copy.eyebrow}</p><p>{interfaceContent.hero.context[language]}</p></div>
        <div className="about__center">
          <h2 className="about__heading">{copy.title}</h2>
          <div className="about__summary">
            {copy.summary.split('\n').map(line => <p key={line}>{line}</p>)}
          </div>
        </div>
        <div className="about__metrics" role="region" aria-label={copy.statsLabel}>
          {groups.map((group, index) => (
            <div className="stats-grid scene-cut" data-scroll-chapter key={group[0].value} hidden={!compact && current !== index}>
              {group.map(stat => (
                <div key={stat.value}><strong>{stat.value}</strong><span>{stat[language]}</span></div>
              ))}
            </div>
          ))}
        </div>
        {!compact && <SceneControls index={current} count={groups.length} label={copy.statsLabel} select={select} />}
      </div>
    </section>
  )
}
