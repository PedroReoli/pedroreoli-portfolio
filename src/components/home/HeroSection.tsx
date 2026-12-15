import { useRef } from 'react'
import { ArrowDown, ArrowUpRight, FileText } from 'lucide-react'
import { interfaceContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useRouter } from '@/context/RouterContext'
import { useReveal } from '@/hooks/useReveal'

export function HeroSection() {
  const { language } = useLanguage()
  const { navigate } = useRouter()
  const ref = useRef<HTMLElement>(null)
  const portraitRef = useRef<HTMLImageElement>(null)
  const hero = interfaceContent.hero
  const copy = hero[language]
  useReveal(ref, { holdMs: 800, holdUntilImage: portraitRef })

  return (
    <section ref={ref} id={hero.id} className="hero">
      <div className="hero__background" aria-hidden="true">
        <div className="hero__orbit" />
        <picture className="film-media">
          <source
            type="image/webp"
            srcSet="/images/hero-bg-480.webp 480w, /images/hero-bg-640.webp 640w, /images/hero-bg-800.webp 800w, /images/hero-bg-1200.webp 1200w, /images/hero-bg-1672.webp 1672w"
            sizes="(max-width: 760px) 140vw, min(93vw, 1320px)"
          />
          <img
            ref={portraitRef}
            src="/images/hero-bg.png"
            alt=""
            className="hero__background-image"
            width="1672"
            height="941"
            fetchPriority="high"
            loading="eager"
          />
        </picture>
      </div>

      <div className="shell hero__shell">
        <div className="hero__copy">
          <p className="hero__eyebrow">{copy.role}</p>
          <h1 className="hero__headline" aria-label={hero.name.accessible}>
            {[hero.name.firstLine, hero.name.secondLine].map((word, line) => (
              <span key={word} aria-hidden="true">
                {Array.from(word).map((letter, index) => (
                  <b key={index} style={{ animationDelay: (line * 5 + index) * 35 + 'ms' }}>{letter}</b>
                ))}
                {line === 1 && <b className="hero__dot">.</b>}
              </span>
            ))}
          </h1>
          <p className="hero__description">
            {copy.statement}
          </p>
          <div className="hero__actions-group">
            <a className="hero__btn-primary" href={hero.actionHref}>
              {copy.action}<ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <a
              className="hero__btn-secondary"
              href="/curriculo"
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault()
                  navigate('/curriculo')
                }
              }}
              aria-label={language === 'pt' ? 'Ver currículo' : 'View resume'}
            >
              <FileText size={18} aria-hidden="true" />
              {language === 'pt' ? 'Currículo' : 'Resume'}
            </a>
          </div>
        </div>
        <div className="hero__rail" data-reveal>
          <a className="hero__scroll-indicator" href="#sobre">
            <ArrowDown size={16} aria-hidden="true" />{copy.scroll}
          </a>
          <span>{copy.availability}</span>
          <div>
            {interfaceContent.footer.contacts.filter(link => ['github', 'linkedin'].includes(link.icon)).map(link => (
              <a key={link.icon} href={link.href} target="_blank" rel="noreferrer">
                {link.label}<ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
