import labels from '@content/labels.json'
import { useState } from 'react'
import { Maximize2 } from 'lucide-react'
import type { Work as Project } from '@/components/projects/WorkCover'
import { useLanguage } from '@/context/LanguageContext'
import { ProjectDemo } from '@/components/home/ProjectDemo'
import { ProjectViewerModal } from '@/components/projects/ProjectViewerModal'
import '@/styles/projects-page.css'

function Preview({ project }: { project: Project }) {
  const { language } = useLanguage()
  const [index, setIndex] = useState<number | null>(null)
  const { images, id } = project
  if (images.length) return (
    <>
      <button className="work-cover" aria-haspopup="dialog" onClick={() => setIndex(0)}>
        {id !== 'autocom3' ? <img src={images[0].src} alt={images[0].alt[language]} /> :
        <img src="/images/autocom3-1280.webp"  width="1920" height="1080" fetchPriority="high"
          srcSet="/images/autocom3-480.webp 480w, /images/autocom3-800.webp 800w, /images/autocom3-1280.webp 1280w, /images/autocom3-1920.webp 1920w"
          sizes="(max-width: 760px) 92vw, min(55vw, 760px)" alt={images[0].alt[language]} />}
        <span><Maximize2 size={16} />{labels.gallery[language]} · {images.length}</span>
      </button>
      <ProjectViewerModal images={images} index={index} onChange={setIndex} />
    </>
  )
  if (id === 'achilles' || id === 'argos') return <ProjectDemo id={id} />

  if (project.flow) return <div className="flow-preview">{project.flow[language].split(' → ').map((label, index) =>
    <span key={label}><small>0{index + 1}</small>{label}</span>)}</div>
  return (
    <div aria-hidden="true" className="work-art" data-project={id}>
      <svg viewBox="-320 -200 640 400" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor">
        {Array.from({ length: 50 }, (_, i) => (
          <ellipse key={i} cx={i * 3} rx={100 + i * 4} ry={54 + i * 2} transform={`rotate(${i * 3})`} />
        ))}
      </svg>
      <span>{project.title[language]}</span>
    </div>
  )
}

export function ArchiveCase({project}: {project: Project}) {
  const { language, href } = useLanguage()
  const pt = language === 'pt'
  return <article className="archive-study shell">
    <a href={href('/projetos') + '#' + project.id}>← {pt ? 'Projetos' : 'Projects'}</a>
    <h1>{project.title[language]}</h1>
    <p>{project.summary[language]}</p>
    <div className="work-preview"><Preview project={project}/></div>
    {project.id === 'autocom3' && <ProjectDemo id="autocom3"/>}
    <div className="study-notes">
      <div><h2>{labels.problem[language]}</h2><p>{project.problem[language]}</p>
        <h2>{labels.solution[language]}</h2><p>{project.contribution[language]}</p>
        {project.evaluation && <><h2>{labels.result[language]}</h2><p>{project.evaluation[language]}</p></>}
      </div>
      <aside><h2>Stack</h2><p>{project.stack[language]}</p>
        {project.note && <p>{project.note[language]}</p>}
        {project.links.map(link => <a key={link.href} href={link.href} target="_blank" rel="noreferrer" aria-label={link.label[language] + labels.newTab[language]}>{link.label[language]} ↗</a>)}
      </aside>
    </div>
  </article>
}
