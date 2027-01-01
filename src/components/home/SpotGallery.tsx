import copy from '@content/projectCopy.json'
import type { Work } from '@/data/projects'
import { useRef, useState } from 'react'
import { ArrowUpRight, Maximize2, ScanEye, X } from 'lucide-react'
import { ProjectViewerModal } from '@/components/projects/ProjectViewerModal'
import { WorkCover, WorkTags } from '@/components/projects/WorkCover'
import { useLanguage } from '@/context/LanguageContext'
import '@/styles/spot-gallery.css'

export function SpotGallery({ project }: { project: Work }) {
  const { language } = useLanguage()
  const [photo, setPhoto] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const image = project.images[photo]
  return (
    <div className="spot-media">
      <div className="spot-photo">
        {photo === 0 ? <WorkCover project={project}/> :
          <div className="product-frame">
            <img key={image.src} className="spot-screen" src={image.src} alt={image.alt[language]}/>
          </div>}
        <button type="button" aria-haspopup="dialog" onClick={() => setExpanded(true)}
          aria-label={(copy.enlargeImage[language]) + ' · ' + image.alt[language]}>
          <Maximize2 size={17} aria-hidden="true"/>
        </button>
      </div>
      <div role="group" className="spot-thumbs" aria-label={copy.projectScreenshots[language]}>
        {project.images.map((entry, i) =>
          <button key={entry.src} type="button" aria-pressed={i === photo} onClick={() => setPhoto(i)}
            aria-label={entry.alt[language]} title={entry.alt[language]}>
            <img src={entry.thumbnail ?? entry.src} alt="" loading="lazy" width="176" height="100"/>
          </button>)}
      </div>
      <ProjectViewerModal images={project.images} index={expanded ? photo : null} onChange={next => {
        if (next === null) setExpanded(false)
        else setPhoto(next)
      }}/>
    </div>
  )
}

export function QuickLook({ project }: { project: Work }) {
  const { language, href } = useLanguage()
  const dialog = useRef<HTMLDialogElement>(null)
  const id = 'quick-' + project.id
  return <>
    <button type="button" className="spot-quick" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
      <ScanEye size={17} aria-hidden="true"/>{copy.quickLook[language]}
    </button>
    <dialog className="spot-dialog" ref={dialog} aria-labelledby={id} onClick={event => {
      if (event.target === event.currentTarget) dialog.current?.close()
    }}>
      <article>
        <button type="button" onClick={() => dialog.current?.close()} aria-label={copy.close[language]}><X size={20}/></button>
        <div className="product-type">{project.kind?.[language]}</div>
        <h4 id={id}>{project.title[language]}</h4>
        <strong>{copy.theProblem[language]}</strong>
        <p>{project.problem[language]}</p>
        <strong>{copy.quickSolution[language]}</strong>
        <p>{project.contribution[language]}</p>
        <WorkTags project={project}/>
        <a href={href('/projetos/' + project.id)}>{copy.readFullCaseStudy[language]} <ArrowUpRight size={18}/></a>
      </article>
    </dialog>
  </>
}
