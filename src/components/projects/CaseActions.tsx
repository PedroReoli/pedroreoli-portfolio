import labels from '@content/labels.json'
import { useRef } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import type projects from '@content/projectShowcase.json'
import { useLanguage } from '@/context/LanguageContext'

export function CaseActions({ project }: { project: typeof projects[number] }) {
  const { language } = useLanguage()
  const dialog = useRef<HTMLDialogElement>(null)
  const first = project.links[0]
  return <div className="case-actions">
    <button className="work-more" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
      {labels.case[language]} <ArrowUpRight size={17} />
    </button>
    {first ? <a href={first.href} target="_blank" rel="noopener noreferrer">
      {first.label[language]} ↗
    </a> : <button onClick={() => {
      dialog.current?.showModal()
      dialog.current?.querySelector('details')?.setAttribute('open', '')
    }}>{labels.flow[language]} ↗</button>}
    <dialog className="work-details" ref={dialog} aria-label={project.title[language]}>
      <button onClick={() => dialog.current?.close()} aria-label={labels.close[language]}><X /></button>
      <h3>{project.title[language]}</h3>
      <strong>{labels.problem[language]}</strong><p>{project.problem[language]}</p>
      <strong>{labels.solution[language]}</strong><p>{project.contribution[language]}</p>
      <strong>{labels.result[language]}</strong><p>{project.summary[language]} {project.evaluation?.[language]}</p>
      <strong>Stack</strong><p>{project.stack[language]}</p>
      {project.flow && <details><summary>{labels.process[language]}</summary><p>{project.flow[language]}</p></details>}
      {project.note && <p>{project.note[language]}</p>}
      {project.links.map(link => <a key={link.href} aria-label={link.label[language] + (labels.newTab[language])} href={link.href} target="_blank" rel="noopener noreferrer">
        {link.label[language]} <ArrowUpRight size={17} />
      </a>)}
    </dialog>
  </div>
}
