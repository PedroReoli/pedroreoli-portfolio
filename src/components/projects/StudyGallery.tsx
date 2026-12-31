import { useState } from 'react'
import { Maximize2 } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { useSwipeSteps } from '@/hooks/useSwipeSteps'
import { SceneControls } from '@/components/common/SceneControls'
import type { Work } from './WorkCover'

type GalleryProps = { images: Work['images']; heading: string; onZoom: (index: number) => void }

export function StudyGallery({ images, heading, onZoom }: GalleryProps) {
  const { language, t } = useLanguage()
  const [index, select] = useState(0)
  const gestures = useSwipeSteps(index, images.length, select)
  const current = images[index]
  const city = images.findIndex(image => image.src.endsWith('/agentown/city.webp'))
  const skyline = images.findIndex(image => image.src.endsWith('/agentown/skyline.webp'))
  const zoomLabel = language === 'pt' ? 'Ampliar captura' : 'Enlarge screenshot'
  return <section className="study-gallery" id="gallery" data-reveal>
    <header>
      <h2>{heading}</h2>
      {images.length > 1 && <SceneControls index={index} count={images.length} select={select} label={heading} />}
    </header>
    {city >= 0 && skyline >= 0 && <div className="study-views" role="group" aria-label={language === 'pt' ? 'Vista da cidade' : 'City view'}>
      <button aria-pressed={index === city} onClick={() => select(city)}>{language === 'pt' ? 'Mapa 2D' : '2D map'}</button>
      <button aria-pressed={index === skyline} onClick={() => select(skyline)}>{language === 'pt' ? 'Cidade 3D' : '3D city'}</button>
    </div>}
    <figure>
      <button {...gestures} onClick={() => onZoom(index)} aria-haspopup="dialog" aria-label={zoomLabel}>
        <img key={current.src} src={current.src} alt={t(current.alt)} loading="lazy" decoding="async" />
        <Maximize2 size={16} />
      </button>
      <figcaption aria-live="polite">{t(current.alt)}</figcaption>
    </figure>
    {images.length > 1 && <div className="study-thumbs" role="group" aria-label={heading}>
      {images.map((image, i) => <button key={image.src} onClick={() => select(i)}
        aria-label={t(image.alt)} aria-pressed={i === index}>
        <img src={image.src} loading="lazy" alt="" />
      </button>)}
    </div>}
  </section>
}
