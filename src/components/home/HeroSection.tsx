import labels from '@content/labels.json'
import { useRef } from 'react'
import { ArrowDown, ArrowUpRight, FileText } from 'lucide-react'
import { interfaceContent, siteContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useRouter } from '@/context/RouterContext'
import { useReveal } from '@/hooks/useReveal'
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
      <div className="hero__background">
        <svg className="hero-sculpture" aria-hidden="true" viewBox="-70 -70 140 140" focusable="false">
          <defs>
            <linearGradient id="wire">
              <stop stopColor="#e6b13c" stopOpacity=".02" /><stop offset=".56" stopColor="#ffe79e" stopOpacity=".7" />
              <stop offset="1" stopColor="#fed660" stopOpacity=".12" />
            </linearGradient>
          </defs>
          <g fill="none" strokeWidth=".18" stroke="url(#wire)">
            <circle r="55" strokeDasharray=".24 1" />
            <circle r="60" strokeOpacity=".35" />
            <ellipse rx="75" ry="37" transform="rotate(-36)" />
            <ellipse rx="75" ry="34" transform="rotate(-36)" strokeOpacity=".4" />
            <ellipse rx="44" ry="72" transform="rotate(-46)" />
            <path d="M-63 -41h3m-1.5 -1.5v3M59 41h3m-1.5 -1.5v3" stroke="#ffe698" />
          </g>
          <g fill="#ffda54">
            <circle cx="0" cy="-55" r=".7" /><circle cx="-55" cy="0" r=".5" />
            <circle cx="55" cy="0" r=".5" /><circle cx="0" cy="55" r=".7" />
          </g>
        </svg>
        <div className="portrait-sun" aria-hidden="true" />
        <picture>
          <source type="image/webp" sizes="(max-width: 760px) min(60vw, 289px), min(37vw, 58svh, 548px)"
            srcSet="/images/pedro-render-480.webp 480w, /images/pedro-render-960.webp 960w" />
          <img ref={portraitRef} className="hero-portrait" src="/images/pedro-render-480.webp"
            alt="Pedro Reoli" width="960" height="960" fetchPriority="high" />
        </picture>
      </div>
      <div className="shell hero__shell">
        <div className="hero__copy">
          <div className="hero-signature">
            <span className="hero-badge" aria-hidden="true" />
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
