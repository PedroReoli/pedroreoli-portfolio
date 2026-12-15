import { useRef, useState } from 'react'
import { X } from 'lucide-react'
import { technologyContent, interfaceContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useScrollSteps } from '@/hooks/useScrollSteps'
import { Icon } from '@/components/common/Icon'
import type { TechnologyTool } from '@/types/content'
import { SceneControls } from '@/components/common/SceneControls'

export function StackSection() {
  const { language } = useLanguage()
  const dialog = useRef<HTMLDialogElement>(null)
  const section = interfaceContent.stack
  const copy = section[language]
  const { groups } = technologyContent
  const { ref, panel, current, select } = useScrollSteps(groups.length)
  const [tool, inspect] = useState<TechnologyTool>()

  return (
    <section ref={ref} data-scroll-steps id={section.id} className="stack-section">
      <div ref={panel} className="shell" data-reveal>
        <div className="scene-title">
          <h2>{copy.title} <em>{section.titleAccent}</em></h2>
          <SceneControls label={copy.ariaLabel} index={current} count={groups.length} select={select} />
        </div>
        <div className="stack-layout">
          <div className="stack-index">
            <p>{copy.description}</p>
            {groups.map((group, index) => (
              <button key={group.number} aria-pressed={index === current} onClick={() => select(index)}>
                <span>{group.number}</span>{group.title[language]}
              </button>
            ))}
          </div>
          <div className="stack-grid">
            {groups.map((group, index) => (
              <article key={group.number} hidden={current !== index} aria-label={group.title[language]}>
                <h3>{group.title[language]}</h3>
                <ul>
                  {group.tools.map((entry, position) => (
                    <li key={entry.name} style={{ animationDelay: position * 22 + 'ms' }}>
                      <button aria-haspopup="dialog" onClick={() => {
                        inspect(entry)
                        dialog.current?.showModal()
                      }}>
                        <Icon name={entry.icon} image={entry.image} size={26} />
                        {entry.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
      <dialog ref={dialog} className="timeline-details" aria-labelledby="tool-name">
        <div className="timeline-details__header">
          <h3 id="tool-name">{tool?.name}</h3>
          <button aria-label={language === 'pt' ? 'Fechar' : 'Close'} onClick={() => dialog.current?.close()}><X size={18}/></button>
        </div>
        <strong>{tool?.where?.[language]}</strong>
        <p>{tool?.usage?.[language]}</p>
      </dialog>
    </section>
  )
}
