import { useState } from 'react'
import { Maximize2 } from 'lucide-react'
import type projects from '@content/projectShowcase.json'
import { useLanguage } from '@/context/LanguageContext'
import { ProjectViewerModal } from './ProjectViewerModal'

type Props = { images: typeof projects[number]['images']; priority?: boolean }

export function ProjectCover({ images, priority = false }: Props) {
  const { language } = useLanguage()
  const [index, setIndex] = useState<number | null>(null)
  return (
    <>
      <button className="work-cover" aria-haspopup="dialog" onClick={() => setIndex(0)}>
        <img src="/images/autocom3-1280.webp" width="1920" height="1080" loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          srcSet="/images/autocom3-480.webp 480w, /images/autocom3-800.webp 800w, /images/autocom3-1280.webp 1280w, /images/autocom3-1920.webp 1920w"
          sizes="(max-width: 760px) 92vw, min(55vw, 760px)" alt={images[0].alt[language]} />
        <span><Maximize2 size={16} />{language === 'pt' ? 'Abrir galeria' : 'Open gallery'} · {images.length}</span>
      </button>
      <ProjectViewerModal images={images} index={index} onChange={setIndex} />
    </>
  )
}
