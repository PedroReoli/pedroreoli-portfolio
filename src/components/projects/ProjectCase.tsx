import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react'
import { SceneControls } from '@/components/common/SceneControls'
import { Icon } from '@/components/common/Icon'
import type { Language } from '@/types/content'
import type { EditorialCase, EditorialScreenshot, EditorialGalleryGroup } from './projectEditorial'
import { projectsCopy } from './projectEditorial'

interface Props {
  project: EditorialCase
  language: Language
}

function GalleryGroupCarousel({ group, language, onSelect }: { group: EditorialGalleryGroup; language: Language; onSelect: (img: EditorialScreenshot) => void }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const total = group.items.length
  const current = group.items[currentIndex]

  const prev = () => setCurrentIndex((idx) => (idx - 1 + total) % total)
  const next = () => setCurrentIndex((idx) => (idx + 1) % total)

  return (
    <div className="projects-case__carousel-card">
      <div className="projects-case__carousel-header">
        <div className="projects-case__carousel-headline">
          <h4>{group.title[language]}</h4>
          <p className="projects-case__carousel-desc">{group.description[language]}</p>
        </div>
        <div className="projects-case__carousel-nav">
          <span className="projects-case__carousel-counter">{currentIndex + 1} / {total}</span>
          <button type="button" onClick={prev} aria-label={language === 'pt' ? 'Imagem anterior' : 'Previous image'} className="projects-case__carousel-btn">
            <ChevronLeft size={16} />
          </button>
          <button type="button" onClick={next} aria-label={language === 'pt' ? 'Próxima imagem' : 'Next image'} className="projects-case__carousel-btn">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div
        className="projects-case__carousel-stage"
        onClick={() => onSelect(current)}
        role="button"
        tabIndex={0}
        aria-label={`${current.title[language]} — ${language === 'pt' ? 'Expandir' : 'Expand'}`}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(current); } }}
      >
        <img key={current.src} src={current.src} alt={current.title[language]} loading="lazy" />
        <span className="projects-case__gallery-zoom">
          <Icon name="arrow-up-right" size={16} />
        </span>
      </div>

      <div className="projects-case__carousel-caption">
        <strong>{current.title[language]}</strong>
        <p>{current.caption[language]}</p>
      </div>
    </div>
  )
}

export function ProjectCase({ project, language }: Props) {
  const copy = projectsCopy[language]
  const summary = project.quickSummary
  const evidence = summary?.evidence ?? (project.evidence?.[0] && { ...project.evidence[0], external: true })
  const otherEvidence = project.evidence?.filter(link => !summary || link.href !== evidence?.href)
  const detailNote = !summary || evidence ? project.note : undefined
  const hasDetailEvidence = Boolean(detailNote || otherEvidence?.length)
  const metrics = project.metrics?.slice(summary ? 2 : 0)
  const summaryCopy = language === 'pt'
    ? { title: 'Resumo do case', problem: 'O problema', contribution: 'Minha contribuição', results: 'Resultados', evidence: 'Evidência' }
    : { title: 'Case summary', problem: 'The problem', contribution: 'My contribution', results: 'Results', evidence: 'Evidence' }
  const [storyIndex, setStory] = useState(0)
  const [architecture, setArchitecture] = useState(0)
  const [gallery, setGallery] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [modalIndex, setModalIndex] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  // Flatten all gallery screenshots across groups for linear lightbox browsing
  const allScreenshots: EditorialScreenshot[] = project.galleryGroups
    ? project.galleryGroups.flatMap((g) => g.items)
    : project.gallery || []

  const selectedScreenshot = modalIndex !== null && allScreenshots[modalIndex] ? allScreenshots[modalIndex] : null
  const modalOpen = selectedScreenshot !== null

  useEffect(() => {
    const dialog = dialogRef.current
    if (!modalOpen || !dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [modalOpen])

  const handleSelectScreenshot = (img: EditorialScreenshot) => {
    setZoom(false)
    const idx = allScreenshots.findIndex((s) => s.src === img.src)
    setModalIndex(idx !== -1 ? idx : 0)
  }

  const prevModal = () => {
    if (allScreenshots.length <= 1) return
    setModalIndex((idx) => (idx !== null ? (idx - 1 + allScreenshots.length) % allScreenshots.length : 0))
  }

  const nextModal = () => {
    if (allScreenshots.length <= 1) return
    setModalIndex((idx) => (idx !== null ? (idx + 1) % allScreenshots.length : 0))
  }

  return (
    <article className="projects-case" id={project.id} aria-labelledby={`${project.id}-title`} tabIndex={-1} data-project-topic>
      <div className="projects-case__header">
        <div>
          <p className="projects-case__type">{project.type[language]}</p>
          <h2 id={`${project.id}-title`} style={{ viewTransitionName: `project-${project.id}` }}>{project.name}</h2>
        </div>
        <p className="projects-case__intro">{project.introduction[language]}</p>
      </div>

      {allScreenshots.length > 0 && (
        <button className="case-cover" type="button" onClick={() => { setZoom(false); setModalIndex(0) }} aria-haspopup="dialog">
          <img src={allScreenshots[0].src} alt={allScreenshots[0].title[language]} loading="lazy" />
          <span>{language === 'pt' ? 'Abrir galeria' : 'Open gallery'} · {allScreenshots.length} <Icon name="arrow-up-right" size={17}/></span>
        </button>
      )}

      {summary && (
        <section className="projects-case__summary" aria-labelledby={`${project.id}-summary-title`}>
          <h3 id={`${project.id}-summary-title`}>{summaryCopy.title}</h3>
          <dl className="projects-case__summary-details">
            <div>
              <dt>{summaryCopy.problem}</dt>
              <dd>{summary.problem[language]}</dd>
            </div>
            <div>
              <dt>{summaryCopy.contribution}</dt>
              <dd>{summary.contribution[language]}</dd>
            </div>
          </dl>
          <div className="projects-case__summary-results" id={`${project.id}-resultados`} tabIndex={-1} data-project-topic>
            <h4>{summaryCopy.results}</h4>
            {summary.result ? <p>{summary.result[language]}</p> : <dl>
              {project.metrics?.slice(0, 2).map(metric => (
                <div key={metric.value}>
                  <dt>{metric.label[language]}</dt>
                  <dd>{metric.value}</dd>
                </div>
              ))}
            </dl>}
          </div>
          <p className="projects-case__summary-evidence" id={hasDetailEvidence ? undefined : `${project.id}-referencias`} tabIndex={hasDetailEvidence ? undefined : -1} data-project-topic={hasDetailEvidence ? undefined : true}>
            <strong>{summaryCopy.evidence}</strong>
            {evidence ? <a
              href={evidence.href}
              target={evidence.external ? '_blank' : undefined}
              rel={evidence.external ? 'noopener noreferrer' : undefined}
              aria-label={evidence.external ? `${evidence.label[language]} — ${project.name} (${copy.external})` : undefined}
            >
              {evidence.label[language]}
              <Icon name={evidence.external ? 'arrow-up-right' : 'arrow-down'} size={16} />
            </a> : <span>{project.note?.[language]}</span>}
          </p>
        </section>
      )}

      {metrics && metrics.length > 0 && (
        <div className="projects-case__metrics" id={summary ? undefined : `${project.id}-resultados`} tabIndex={summary ? undefined : -1} data-project-topic={summary ? undefined : true} aria-label={copy.metrics}>
          {metrics.map((m) => (
            <div key={m.value + m.label.pt} className="projects-case__metric-card">
              <span className="projects-case__metric-val">{m.value}</span>
              <span className="projects-case__metric-lbl">{m.label[language]}</span>
            </div>
          ))}
        </div>
      )}

      <div className={`projects-case__visual projects-case__visual--${project.id}`} id={`${project.id}-diagrama`} tabIndex={-1} data-project-topic>
        <div className="projects-case__visual-head">
          <span>{project.name}</span><span>{copy.diagram}</span>
        </div>
        <div className="projects-case__diagram" role="group" aria-label={project.diagramLabel[language]}>
          {project.diagram.map((item, index) => (
            <div className="projects-case__node" key={item.pt}>
              <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <strong>{item[language]}</strong>
            </div>
          ))}
        </div>
        <span className="projects-case__visual-caption">{project.diagramLabel[language]}</span>
      </div>

      {project.starStories && project.starStories.length > 0 && (
        <div className="projects-case__star-section" id={`${project.id}-desafios`} tabIndex={-1} data-project-topic>
          <header className="projects-case__sub-header">
            <h3>{language === 'pt' ? 'Desafios e soluções' : 'Key Challenges & Solutions'}</h3>
            <p>{language === 'pt' ? 'Desafios críticos de arquitetura e entregas em produção' : 'Critical architecture challenges and production deliverables'}</p>
          </header>
          <SceneControls label={language === 'pt' ? 'Desafios' : 'Challenges'} index={storyIndex} count={project.starStories.length} select={setStory}/>
          <div className="projects-case__star-grid">
            {project.starStories.map((story, idx) => (
              <div
                key={story.title.pt}
                className="projects-case__star-card scene-cut" hidden={idx !== storyIndex}
              >
                <div className="projects-case__star-top">
                  <span className="projects-case__star-tag">{story.tag[language]}</span>
                  <span className="projects-case__star-metric">{story.metric[language]}</span>
                </div>
                <h4>{story.title[language]}</h4>
                <p>{story.summary[language]}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {project.architectures && project.architectures.length > 0 && (
        <div className="projects-case__arch-section" id={`${project.id}-arquitetura`} tabIndex={-1} data-project-topic>
          <header className="projects-case__sub-header">
            <h3>{language === 'pt' ? 'Arquitetura do ecossistema' : 'System architecture'}</h3>
            <p>{language === 'pt' ? 'Portal Web, ERP Desktop, Engine de Dev e App Mobile B2B' : 'Web Portal, Desktop ERP, Dev Engine and B2B Mobile App'}</p>
          </header>
          <SceneControls label={language === 'pt' ? 'Arquitetura' : 'Architecture'} index={architecture} count={project.architectures.length} select={setArchitecture}/>
          <div className="projects-case__arch-grid">
            {project.architectures.map((arch, index) => (
              <div key={arch.title.pt} className="projects-case__arch-card scene-cut" hidden={index !== architecture}>
                <h4>{arch.title[language]}</h4>
                <code className="projects-case__arch-tech">{arch.tech[language]}</code>
                <p>{arch.description[language]}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {project.galleryGroups && project.galleryGroups.length > 0 && (
        <div className="projects-case__gallery-section" id={`${project.id}-galeria`} tabIndex={-1} data-project-topic>
          <header className="projects-case__sub-header">
            <h3>{language === 'pt' ? 'Galeria por Sistemas & Módulos' : 'Systems & Modules Gallery'}</h3>
            <p>{language === 'pt' ? 'Capturas organizadas por contexto operacional com dados sensíveis mascarados' : 'Screens categorized by business context with privacy-masked operational data'}</p>
          </header>
          <SceneControls label={language === 'pt' ? 'Módulos' : 'Modules'} index={gallery} count={project.galleryGroups.length} select={setGallery}/>
          <div className="projects-case__carousels-grid">
            {project.galleryGroups.map((group, index) => index === gallery && (
              <GalleryGroupCarousel
                key={group.id}
                group={group}
                language={language}
                onSelect={handleSelectScreenshot}
              />
            ))}
          </div>
        </div>
      )}

      {selectedScreenshot && (
        <dialog
          ref={dialogRef}
          className="projects-case__modal"
          aria-label={selectedScreenshot.title[language]}
          onCancel={() => setModalIndex(null)}
          onKeyDown={event => {
            if (zoom && event.target instanceof HTMLElement && event.target.classList.contains('case-image')) return
            if (event.key === 'ArrowLeft') prevModal()
            if (event.key === 'ArrowRight') nextModal()
          }}
          onClick={event => { if (event.target === event.currentTarget) setModalIndex(null) }}
        >
          <div className="projects-case__modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="projects-case__modal-close"
              onClick={() => setModalIndex(null)}
              aria-label={language === 'pt' ? 'Fechar visualização' : 'Close viewer'}
            >
              ✕
            </button>
            <div className="projects-case__modal-stage">
              <button
                type="button"
                className="projects-case__modal-nav projects-case__modal-nav--prev"
                onClick={prevModal}
                aria-label={language === 'pt' ? 'Imagem anterior' : 'Previous image'}
              >
                <ChevronLeft size={24} />
              </button>
              <div key={selectedScreenshot.src} className="case-image" data-zoom={zoom} tabIndex={zoom ? 0 : undefined}>
                <img src={selectedScreenshot.src} alt={selectedScreenshot.title[language]} />
              </div>
              <button className="case-zoom" onClick={() => setZoom(!zoom)} aria-pressed={zoom}
                aria-label={language === 'pt' ? 'Ampliar imagem' : 'Zoom image'}>
                {zoom ? <ZoomOut size={19}/> : <ZoomIn size={19}/>}
              </button>
              <button
                type="button"
                className="projects-case__modal-nav projects-case__modal-nav--next"
                onClick={nextModal}
                aria-label={language === 'pt' ? 'Próxima imagem' : 'Next image'}
              >
                <ChevronRight size={24} />
              </button>
            </div>
            <div className="projects-case__modal-footer">
              <div>
                <span className="projects-case__gallery-tag">{selectedScreenshot.tag}</span>
                <h3>{selectedScreenshot.title[language]}</h3>
              </div>
              <div className="projects-case__modal-info">
                <span className="projects-case__modal-counter">
                  {(modalIndex ?? 0) + 1} / {allScreenshots.length}
                </span>
                <p>{selectedScreenshot.caption[language]}</p>
              </div>
            </div>
          </div>
        </dialog>
      )}

      <div className="projects-case__body">
        <div className="projects-case__detail" id={`${project.id}-contexto`} tabIndex={-1} data-project-topic>
          <h3>{project.contextLabel[language]}</h3>
          <p>{project.context[language]}</p>
        </div>
        <div className="projects-case__detail" id={`${project.id}-abordagem`} tabIndex={-1} data-project-topic>
          <h3>{project.approachLabel[language]}</h3>
          <p>{project.approach[language]}</p>
        </div>
        {hasDetailEvidence && (
          <div className="projects-case__evidence" id={`${project.id}-referencias`} tabIndex={-1} data-project-topic>
            {detailNote && <p className="projects-case__note">{detailNote[language]}</p>}
            {otherEvidence?.map(({ href, label }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label[language]} — ${project.name} (${copy.external})`}>
                {label[language]} <Icon name="arrow-up-right" size={20} />
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}

