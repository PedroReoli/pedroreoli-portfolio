import type projects from '@content/projectShowcase.json'
import { useLanguage } from '@/context/LanguageContext'

export type Work = typeof projects[number]

export function WorkCover({ project, priority = false }: { project: Work; priority?: boolean }) {
  const { language } = useLanguage()
  const { id, images } = project
  const cover = images[0]
  if (!cover) return null
  const dir = '/images/work/' + id
  return <div className="product-frame">
    <div className="product-display">
      <img src={cover.src} alt={cover.alt[language]}
        srcSet={cover.src === dir + '/cover.webp' ? dir + '/cover-560.webp 560w, ' + dir + '/cover-small.webp 800w, ' + cover.src + ' ' + (id === 'agentown' ? 1280 : id === 'reoli-academy' ? 1366 : 1600) + 'w' : undefined}
        sizes="(max-width: 768px) 74vw, (max-width: 1300px) 44vw, 650px"
        loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} />
    </div>
    {['agentown', 'propose', 'reoli-academy'].includes(id) && <img className="product-phone" src={dir + '/phone.webp'} loading="lazy" alt="" />}
  </div>
}

export function WorkTags({ project }: { project: Work }) {
  const { language } = useLanguage()
  return <div className="work-tags">{project.stack[language].split(' · ').slice(0,4).map(tag => <span key={tag}>{tag}</span>)}</div>
}
