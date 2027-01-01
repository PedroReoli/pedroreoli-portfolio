import { ResumeDownloads } from '@/components/common/ResumeDownloads'
import { useRef } from 'react'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { interfaceContent, siteContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useReveal } from '@/hooks/useReveal'
import labels from '@content/labels.json'
import { Icon } from '@/components/common/SiteIcon'
import { monogram } from '@/components/common/monogram'
import '@/styles/footer.css'

function SignatureRelief() {
  return (
    <svg className="contact-relief" viewBox="0 0 110 100" aria-hidden="true" focusable="false">
      <defs>
        <path id="contact-mark" d={monogram} fillRule="evenodd" />
        <linearGradient id="contact-gold" x2=".45" y2="1">
          <stop stopColor="#ffeba9" />
          <stop offset=".52" stopColor="#e7ad1c" />
          <stop offset="1" stopColor="#543703" />
        </linearGradient>
      </defs>
      <g transform="translate(2 -3) skewX(-6)">
        {Array.from({ length: 10 }, (_, index) =>
          <use key={index} href="#contact-mark" x={7 - index * .7} y={6 - index * .6} fill="#16130e"
            stroke="url(#contact-gold)" strokeOpacity=".42" strokeWidth=".12" />)}
        <use href="#contact-mark" fill="url(#contact-gold)" stroke="#ffd66c" strokeWidth=".15" />
      </g>
    </svg>
  )
}

export function Footer({ embedded = false }: { embedded?: boolean } = {}) {
  const { language, href } = useLanguage()
  const ref = useRef<HTMLElement>(null)
  const footer = interfaceContent.footer
  const name = interfaceContent.hero.name
  const copy = footer[language]
  useReveal(ref)

  return (
    <footer ref={ref} id={footer.id} className={embedded ? 'contact-section contact-section--embedded' : 'contact-section'}>
      <SignatureRelief />
      <div className="shell">
        <div className="section-kicker section-kicker--dark" data-reveal>
          <span>{footer.sectionNumber}</span>
          <p>{copy.eyebrow}</p>
          <p>{siteContent.profile.address.locality} / {siteContent.profile.address.country}</p>
        </div>

        <div className="contact-intro">
          <div className="contact-section__main" data-reveal data-reveal-delay="55">
            <p className="contact-signature">{name.firstLine} <em>{name.secondLine}</em><span>.</span></p>
            <p className="contact-section__prompt">{copy.prompt}</p>
            <a className="contact-section__headline" href={footer.ctaHref}>
              <span>{copy.ctaFirst}</span>
              <em>{copy.ctaSecond}</em>
              <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
          <div className="contact-resume" data-reveal data-reveal-delay="95">
            <a href={href('/curriculo')}>
              {labels.resumeLink[language]} <ArrowUpRight aria-hidden="true" size={20} />
            </a>
            <ResumeDownloads />
          </div>
        </div>

        <nav className="contact-grid" aria-label={copy.linksLabel}>
          {footer.contacts.map((contact, index) => (
            <a
              key={contact.label}
              href={contact.href}
              target={contact.external ? '_blank' : undefined}
              rel={contact.external ? 'noreferrer' : undefined}
              data-reveal
              data-reveal-delay={110 + index * 45}
            >
              <span>{contact.detail[language]}</span>
              <strong>
                <span className="contact-grid__icon" aria-hidden="true">
                  <Icon name={contact.icon} size={18} />
                </span>
                {contact.label}
              </strong>
              <ArrowUpRight className="contact-grid__arrow" aria-hidden="true" />
            </a>
          ))}
        </nav>

        <div className="contact-section__bottom" data-reveal data-reveal-delay="110">
          <p>© {new Date().getFullYear()} {siteContent.legalName}</p>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>
            {copy.backToTop}<ArrowUp aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  )
}
