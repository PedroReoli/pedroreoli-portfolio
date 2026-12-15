import { useLayoutEffect, useRef, useState } from 'react'
import { interfaceContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useReveal } from '@/hooks/useReveal'
import { SceneControls } from '@/components/common/SceneControls'

export function AboutSection() {
  const { language } = useLanguage()
  const ref = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)
  const about = interfaceContent.about
  const copy = about[language]
  useReveal(ref)
  const groups = [about.stats.slice(0, 4), about.stats.slice(4)]

  useLayoutEffect(() => {
    const section = ref.current
    const shell = panel.current
    if (!section || !shell) return

    let travel = 0
    function sync() {
      if (travel > 0 && section) {
        setCurrent(-section.getBoundingClientRect().top >= travel / 2 ? 1 : 0)
      }
    }
    const measure = () => {
      // At high zoom, let the whole panel flow and keep the manual controls.
      section.toggleAttribute('data-pinned', shell.offsetHeight <= window.innerHeight + 1)
      travel = section.offsetHeight - shell.offsetHeight
      sync()
    }
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(shell)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', sync, { passive: true })
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', sync)
    }
  }, [])

  function select(index: number) {
    setCurrent(index)
    const section = ref.current
    if (!section || !panel.current) return
    const travel = section.offsetHeight - panel.current.offsetHeight
    if (travel > 0) {
      const start = window.scrollY + section.getBoundingClientRect().top
      window.scrollTo({ top: start + index * travel, behavior: 'instant' })
    }
  }

  return (
    <section ref={ref} id={about.id} className="about">
      <div ref={panel} className="shell about__shell" data-reveal>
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
