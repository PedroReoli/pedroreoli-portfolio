import type { Work } from '@/data/projects'
import { useLanguage } from '@/context/LanguageContext'

export function WorkCover({ project, priority = false }: { project: Work; priority?: boolean }) {
  const { language } = useLanguage()
  const { images, phone } = project
  const cover = images[0]
  if (!cover) return null
  const sources = cover.variants?.map(item => item.src + ' ' + item.width + 'w').join(', ')
  return <div className="product-frame">
    <div className="product-display">
      <img src={cover.src} alt={cover.alt[language]}
        srcSet={sources ?? cover.src}
        sizes="(max-width: 768px) 74vw, (max-width: 1300px) 44vw, 650px"
        loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} />
    </div>
    {phone && <img className="product-phone" src={phone} loading="lazy" alt="" />}
  </div>
}

export function WorkTags({ project }: { project: Work }) {
  const { language } = useLanguage()
  return <div className="work-tags">{project.stack[language].split(' · ').slice(0,4).map(tag => <span key={tag}>{tag}</span>)}</div>
}
