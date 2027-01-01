import { useEffect, useRef, useState, type ComponentProps } from 'react'
import type { ProjectViewerModal } from '@/components/projects/ProjectViewerModal'
import { useLanguage } from '@/context/LanguageContext'

type Viewer = typeof ProjectViewerModal

export function GalleryViewer(props: ComponentProps<Viewer>) {
  const { language } = useLanguage()
  const marker = useRef<HTMLSpanElement>(null)
  const [Modal, setModal] = useState<Viewer>()
  const [failed, setFailed] = useState(false)
  const open = props.index !== null

  useEffect(() => {
    if (Modal) return
    let active = true
    const load = () => {
      import('@/components/projects/ProjectViewerModal').then(module => {
        if (active) setModal(() => module.ProjectViewerModal)
      }).catch(() => {
        // Se a antecipação falhar, a abertura ainda tenta carregar o módulo.
        if (active && open) setFailed(true)
      })
    }
    const section = marker.current?.closest('section')
    let observer: IntersectionObserver | undefined
    if (open) load()
    else if (section && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return
        observer?.disconnect()
        load()
      }, { rootMargin: '160px' })
      observer.observe(section)
    }
    return () => {
      active = false
      observer?.disconnect()
    }
  }, [open, Modal])

  if (Modal) return <Modal {...props} />
  if (failed && props.index !== null) {
    return <a href={props.images[props.index].src} target="_blank" rel="noreferrer">
      {language === 'pt' ? 'Galeria indisponível. Abrir imagem' : 'Gallery unavailable. Open image'} ↗
    </a>
  }
  return <span hidden ref={marker} />
}
