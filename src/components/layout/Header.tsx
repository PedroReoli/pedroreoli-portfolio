import { monogram } from '@/components/common/monogram'
import { Icon } from '@/components/common/SiteIcon'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { interfaceContent } from '@/data/content'
import { useLanguage } from '@/context/LanguageContext'
import { useRouter } from '@/context/RouterContext'

export function Header() {
  const { href, language, toggleLanguage } = useLanguage()
  const { pathname, navigate } = useRouter()
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState('')
  const trigger = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  const copy = interfaceContent.header[language]
  useEffect(() => {
    if (pathname !== '/' || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setPosition(entry.target.id)
      }
    }, { rootMargin: '-25% 0px -40% 0px' })
    document.querySelectorAll('.home > section, footer').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [pathname])
  const sectionNames: Record<string, string> = {
    sobre: language === 'pt' ? 'Sobre' : 'About',
    'projetos-selecionados': interfaceContent.selectedProjects[language].title,
    stack: 'Stack',
    experiencia: language === 'pt' ? 'Trajetória' : 'Journey',
    metodo: language === 'pt' ? 'Método' : 'Method',
    proposito: 'FalaAtípica',
    'producao-tecnica-academica': language === 'pt' ? 'Notas' : 'Notes',
    contato: copy.contact,
  }
  const contact = pathname === '/' ? '#contato' : '/#contato'

  useEffect(() => {
    if (!open) return
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false)
    }
    window.addEventListener('keydown', escape)
    window.addEventListener('pointerdown', outside)
    const query = window.matchMedia('(min-width: 769px)')
    const close = () => { if (query.matches) setOpen(false) }
    query.addEventListener('change', close)
    return () => {
      window.removeEventListener('keydown', escape)
      window.removeEventListener('pointerdown', outside)
      query.removeEventListener('change', close)
    }
  }, [open])

  const go = (event: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    setOpen(false)
    if (path.startsWith('#')) return
    event.preventDefault()
    navigate(path)
  }
  const links = interfaceContent.header.navigation.map(item => ({
    ...item,
    active: pathname === item.path || (item.path === '/projetos' && pathname.startsWith('/projetos/')) || (item.path === '/midia-blog' && pathname === '/notas'),
  }))

  return (
    <header className="site-header" ref={header}>
      <a className="skip-link" href="#main-content">{copy.skip}</a>
      <div className="site-header__inner shell">
        <a className="brand" href={href("/")} onClick={e => go(e, '/')} aria-label={'pr. ' + copy.homeAria}>
          <svg className="brand__mark" width="40" height="32" viewBox="0 12 100 80" aria-hidden="true">
            <path fill="currentColor" transform="translate(6 -2) skewX(-6)" fillRule="evenodd" d={monogram} />
          </svg>
          {pathname === '/' && sectionNames[position] && <span className="brand-section" aria-hidden="true">{sectionNames[position]}</span>}
          <span className="brand__name">Pedro Reoli</span>
        </a>
        <nav className="desktop-nav" aria-label={copy.siteLinks}>
          {links.map(item => (
            <a key={item.path} href={href(item.path)} onClick={e => go(e, item.path)}
              aria-current={item.active ? 'page' : undefined}>{item.label[language]}</a>
          ))}
        </nav>
        <div className="site-header__actions">
          <button className="language-switch" type="button" onClick={toggleLanguage} title={copy.switchLanguage}>
            <span>{language === 'pt' ? 'PT' : 'EN'}</span>
            <span className="language-switch__next">{language === 'pt' ? 'EN' : 'PT'}</span>
            <span className="sr-action">{copy.switchLanguage}</span>
          </button>
          {interfaceContent.footer.contacts.map(link => (
            <a className="header-social" href={link.href} key={link.icon} aria-label={link.label}>
              <Icon name={link.icon} size={17} />
            </a>
          ))}
          <button ref={trigger} className="menu-trigger" type="button" aria-expanded={open}
            aria-controls="mobile-menu" aria-label={open ? copy.closeMenu : copy.openMenu}
            onClick={() => setOpen(value => !value)}>
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <nav id="mobile-menu" className="mobile-menu shell" hidden={!open} aria-label={copy.mobileNavigation}>
        {links.map(item => (
          <a key={item.path} href={href(item.path)} onClick={e => go(e, item.path)}
            aria-current={item.active ? 'page' : undefined}>{item.label[language]}</a>
        ))}
        <a href={href(contact)} onClick={e => go(e, contact)}>{copy.contact}<ArrowUpRight size={18} aria-hidden="true" /></a>
      </nav>
    </header>
  )
}
