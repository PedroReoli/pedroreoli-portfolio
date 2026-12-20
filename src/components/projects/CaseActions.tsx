import { useRef } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import type projects from '@content/projectShowcase.json'
import { useLanguage } from '@/context/LanguageContext'

export function CaseActions({ project }: { project: typeof projects[number] }) {
  const { language } = useLanguage()
  const dialog = useRef<HTMLDialogElement>(null)
  const pt = language === 'pt'
  const first = project.links[0]
  return <div className="case-actions">
    <button className="work-more" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
      {pt ? 'Ver case' : 'View case'} <ArrowUpRight size={17} />
    </button>
    {first ? <a href={first.href} target="_blank" rel="noopener noreferrer">
      {first.label[language]} ↗
    </a> : <button onClick={() => {
      dialog.current?.showModal()
      dialog.current?.querySelector('details')?.setAttribute('open', '')
    }}>{pt ? 'Ver fluxo' : 'View flow'} ↗</button>}
    <dialog className="work-details" ref={dialog} aria-label={project.title[language]}>
      <button onClick={() => dialog.current?.close()} aria-label={pt ? 'Fechar' : 'Close'}><X /></button>
      <h3>{project.title[language]}</h3>
      <strong>{pt ? 'Problema' : 'Problem'}</strong><p>{project.problem[language]}</p>
      <strong>{pt ? 'Solução' : 'Solution'}</strong><p>{project.contribution[language]}</p>
      <strong>{pt ? 'Resultado' : 'Result'}</strong><p>{project.summary[language]} {project.evaluation?.[language]}</p>
      <strong>Stack</strong><p>{project.stack[language]}</p>
      {project.flow && <details><summary>{pt ? 'Fluxo' : 'Flow'}</summary><p>{project.flow[language]}</p></details>}
      {project.note && <p>{project.note[language]}</p>}
      {project.links.map(link => <a key={link.href} aria-label={link.label[language] + (pt ? ' (abre em nova aba)' : ' (opens in a new tab)')} href={link.href} target="_blank" rel="noopener noreferrer">
        {link.label[language]} <ArrowUpRight size={17} />
      </a>)}
    </dialog>
  </div>
}
