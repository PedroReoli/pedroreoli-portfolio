import labels from '@content/labels.json'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { technologyContent, interfaceContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useScrollSteps } from '@/hooks/useScrollSteps'

import type { TechnologyTool } from '@/types/content'
import { SceneControls } from '@/components/common/SceneControls'

const Icon = lazy(() => import('@/components/common/Icon').then(module => ({ default: module.Icon })))
const placeholder = <svg width="26" height="26" aria-hidden="true" />

export function StackSection() {
  const { language } = useLanguage()
  const toolName = (tool: TechnologyTool) => language === 'en' ? tool.englishName ?? tool.name : tool.name
  const all = useRef<HTMLDialogElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const section = interfaceContent.stack
  const copy = section[language]
  const { groups } = technologyContent
  const { ref, panel, current, select, swipe } = useScrollSteps(groups.length)
  const [tool, inspect] = useState<TechnologyTool>()
  const [nearby, setNearby] = useState(false)

  // Os traçados SVG da stack ocupam cerca de 40 KB no HTML da home.
  useEffect(() => {
    const section = ref.current
    if (!section || typeof IntersectionObserver === 'undefined') {
      setNearby(true)
      return
    }
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      setNearby(true)
      observer.disconnect()
    }, { rootMargin: '100% 0px' })
    observer.observe(section)
    return () => observer.disconnect()
  }, [ref])

  return (
    <section ref={ref} {...swipe} data-scroll-steps id={section.id} className="stack-section">
      <div ref={panel} className="shell" data-reveal>
        <div className="scene-title">
          <h2>{copy.title} <em>{section.titleAccent}</em></h2>
          <button className="all-stack" onClick={() => all.current?.showModal()}>{labels.all[language]}</button>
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
                        {nearby && current === index
                          ? <Suspense fallback={placeholder}><Icon name={entry.icon} image={entry.image} size={26} /></Suspense>
                          : placeholder}
                        {toolName(entry)}
                      </button>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
      <dialog ref={all} className="timeline-details" aria-label="Stack">
        <div className="timeline-details__header"><h3>Stack</h3><button aria-label={labels.close[language]} onClick={() => all.current?.close()}><X /></button></div>
        {groups.map(group => <p key={group.number}><strong>{group.title[language]}</strong><br />{group.tools.map(toolName).join(' · ')}</p>)}
      </dialog>
      <dialog ref={dialog} className="timeline-details" aria-labelledby="tool-name">
        <div className="timeline-details__header">
          <h3 id="tool-name">{tool && toolName(tool)}</h3>
          <button aria-label={labels.close[language]} onClick={() => dialog.current?.close()}><X size={18}/></button>
        </div>
        <strong>{tool?.where?.[language]}</strong>
        <p>{tool?.usage?.[language]}</p>
      </dialog>
    </section>
  )
}
