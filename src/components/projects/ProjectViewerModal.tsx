import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink, X } from 'lucide-react'
import type { CorporateProjectImage } from '@/types/content'
import { interfaceContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'

interface Props {
  images: Array<Pick<CorporateProjectImage, 'src' | 'alt'> & { srcSet?: string }>
  index: number | null
  onChange: (index: number | null) => void
}

export function ProjectViewerModal({ images, index, onChange }: Props) {
  const { language } = useLanguage()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const copy = interfaceContent.projectViewer[language]
  const open = index !== null
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const image = index === null ? null : images[index]
  const isLoaded = Boolean(image && loadedSrc === image.src)

  useEffect(() => {
    if (index === null || images.length <= 1) return
    const nextIdx = (index + 1) % images.length
    const prevIdx = (index - 1 + images.length) % images.length
    const nextImg = new Image()
    nextImg.src = images[nextIdx].src
    if (images[nextIdx].srcSet) nextImg.srcset = images[nextIdx].srcSet!
    const prevImg = new Image()
    prevImg.src = images[prevIdx].src
    if (images[prevIdx].srcSet) prevImg.srcset = images[prevIdx].srcSet!
  }, [images, index])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (index === null) return
      if (event.key === 'ArrowLeft') onChange((index - 1 + images.length) % images.length)
      if (event.key === 'ArrowRight') onChange((index + 1) % images.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [images.length, index, onChange])

  return (
    <dialog ref={dialogRef} className="project-modal" aria-label={image?.alt[language]} onClose={() => onChange(null)} onCancel={() => onChange(null)}>
      {image && <>
        <button className="project-modal__close" type="button" onClick={() => onChange(null)} aria-label={copy.close}><X /></button>
        <img
          key={image.src}
          className={`project-modal__img ${isLoaded ? 'is-loaded' : 'is-loading'}`}
          src={image.src}
          srcSet={image.srcSet}
          alt={image.alt[language]}
          onLoad={() => setLoadedSrc(image.src)}
          onTouchStart={({ touches }) => {
            swipe.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null
          }}
          onTouchCancel={() => { swipe.current = null }}
          onTouchEnd={({ changedTouches }) => {
            const start = swipe.current
            swipe.current = null
            if (!start || index === null || (window.visualViewport?.scale ?? 1) > 1) return
            const dx = changedTouches[0].clientX - start.x
            const dy = changedTouches[0].clientY - start.y
            if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return
            onChange((index + (dx < 0 ? 1 : -1) + images.length) % images.length)
          }}
        />
        <div className="project-modal__controls">
          <button type="button" onClick={() => onChange((index! - 1 + images.length) % images.length)} aria-label={copy.previous}><ArrowLeft /></button>
          <span aria-live="polite">{String(index! + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}</span>
          <button type="button" onClick={() => onChange((index! + 1) % images.length)} aria-label={copy.next}><ArrowRight /></button>
          <a href={image.src} target="_blank" rel="noopener noreferrer" aria-label={copy.openAria}><ExternalLink size={18} /></a>
        </div>
      </>}
    </dialog>
  )
}
