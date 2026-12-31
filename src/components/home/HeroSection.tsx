import labels from '@content/labels.json'
import { useRef } from 'react'
import { ArrowDown, ArrowUpRight, FileText } from 'lucide-react'
import { interfaceContent, siteContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useRouter } from '@/context/RouterContext'
import { useReveal } from '@/hooks/useReveal'
import { HeroMonogram } from './HeroMonogram'
import '@/styles/hero-scene.css'

export function HeroSection() {
  const { href, language } = useLanguage()
  const { navigate } = useRouter()
  const ref = useRef<HTMLElement>(null)
  const portraitRef = useRef<HTMLImageElement>(null)
  const hero = interfaceContent.hero
  const copy = hero[language]
  useReveal(ref, { holdMs: 800, holdUntilImage: portraitRef })

  return (
    <section ref={ref} id={hero.id} className="hero">
      <HeroMonogram />
      <div className="shell hero__shell">
        <div className="hero__copy">
          <div className="hero-signature">
            <picture className="film-media">
              <source type="image/webp" sizes="110px"
                srcSet="/images/hero-bg-120.webp 120w, /images/hero-bg-240.webp 240w, /images/hero-bg-480.webp 480w" />
              <img ref={portraitRef} src="/images/hero-bg-240.webp" alt="" width="240" height="135"
                decoding="async" fetchPriority="high" />
            </picture>
            <div>
              <p className="hero-name">{siteContent.legalName}</p>
              <p className="hero__eyebrow">{copy.availability}</p>
            </div>
          </div>
          <h1 className="hero__headline" aria-label={hero.name.accessible}>
            <span aria-hidden="true">{hero.name.firstLine}</span>{' '}
            <em aria-hidden="true">{hero.name.secondLine}</em><span className="hero__dot" aria-hidden="true">.</span>
          </h1>
          <p className="hero-role">{copy.role}</p>
          <p className="hero__description">
            {copy.statement}
          </p>
          <div className="hero__actions-group">
            <a className="hero__btn-primary" href={hero.actionHref}>
              {copy.action}<ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <a
              className="hero__btn-secondary"
              href={href("/curriculo")}
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault()
                  navigate('/curriculo')
                }
              }}
              aria-label={labels.resumeLink[language]}
            >
              <FileText size={18} aria-hidden="true" />
              {labels.resume[language]}
            </a>
          </div>
        </div>
        <div className="hero__rail">
          <a className="hero__scroll-indicator" data-reveal href={hero.actionHref}>
            <ArrowDown size={16} aria-hidden="true" />{copy.scroll}
          </a>
          <p className="hero-stack">{hero.stack}</p>
        </div>
      </div>
    </section>
  )
}
