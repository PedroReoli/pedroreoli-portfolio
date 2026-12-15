import { useRef } from 'react'
import { homeContent, technologyContent, interfaceContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useReveal } from '@/hooks/useReveal'
import { Icon } from '@/components/common/Icon'

const projectTools = new Set(homeContent.featuredProjects.flatMap(project => project.technologies))
const shortcuts = technologyContent.groups.flatMap(group => group.tools).filter(tool =>
  projectTools.has(tool.name.split(' · ')[0]),
)

export function StackSection() {
  const { language } = useLanguage()
  const sectionRef = useRef<HTMLElement>(null)
  const section = interfaceContent.stack
  const copy = section[language]
  const details = useRef(new Map<string, HTMLDetailsElement>())
  useReveal(sectionRef)

  function showTool(name: string) {
    const target = details.current.get(name)
    if (!target) return
    target.open = true
    target.querySelector('summary')?.focus({ preventScroll: true })
    target.scrollIntoView?.({ block: 'center' })
  }

  return (
    <section ref={sectionRef} id={section.id} className="stack-section section-light">
      <div className="shell">
        <div className="stack-shortcuts" role="group" aria-label={interfaceContent.featuredProject[language].technologiesLabel}>
          {shortcuts.map((tool, index) => (
            <button key={tool.name} type="button" onClick={() => showTool(tool.name)}
              style={{ '--offset': (shortcuts.length - 1) / 2 - index } as React.CSSProperties}>
              <Icon name={tool.icon} image={tool.image} size={21} />
              {tool.name.split(' · ')[0]}
            </button>
          ))}
        </div>
        <div className="section-kicker" data-reveal>
          <span>{section.sectionNumber}</span><p>{copy.eyebrow}</p><p>{technologyContent.groups.length.toString().padStart(2, '0')}</p>
        </div>
        <div className="stack-section__intro">
          <h2 data-reveal>{copy.title}<em>{section.titleAccent}</em></h2>
          <p data-reveal data-reveal-delay="55">{copy.description}</p>
        </div>
        <div className="stack-grid" aria-label={copy.ariaLabel}>
          {technologyContent.groups.map((group, groupIdx) => (
            <article
              key={group.number}
              data-reveal
              data-reveal-delay={110 + groupIdx * 55}
              className="stack-column-revealed"
            >
              <header><span>{group.number}</span><h3>{group.title[language]}</h3></header>
              <ul>
                {group.tools.map((tool) => {
                  const usageText = tool.usage?.[language]
                  const whereText = tool.where?.[language]
                  return (
                    <li key={tool.name}>
                      <details ref={node => {
                        if (node) details.current.set(tool.name, node)
                        else details.current.delete(tool.name)
                      }}>
                        <summary>
                          <span className="stack-icon"><Icon name={tool.icon} image={tool.image} size={15} /></span>
                          <strong className="stack-grid__label">{tool.name}</strong>
                        </summary>
                        {(whereText || usageText) && (
                          <div className="stack-tooltip" role="note">
                            {whereText && (
                              <span className="stack-tooltip__where">
                                {whereText}
                              </span>
                            )}
                            {usageText && (
                              <span className="stack-tooltip__usage">
                                {usageText}
                              </span>
                            )}
                          </div>
                        )}
                      </details>
                    </li>
                  )
                })}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
