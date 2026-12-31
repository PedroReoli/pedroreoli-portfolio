import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { method } from '@content/interfaceContent.json'
import projects from '@content/projectShowcase.json'
import { useLanguage } from '@/context/LanguageContext'
import '@/styles/method.css'

export function MethodSection() {
  const { language, href } = useLanguage()
  const [active, highlight] = useState(0)
  const list = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const steps = list.current
    if (!steps || typeof IntersectionObserver === 'undefined') return
    const rows = Array.from(steps.children)
    let observer: IntersectionObserver
    function observeReadingLine() {
      observer?.disconnect()
      const line = Math.round(window.innerHeight * .53)
      // Percentuais de rootMargin dependem da largura, inclusive no eixo vertical.
      observer = new IntersectionObserver(entries => {
        const row = entries.find(entry => entry.isIntersecting)
        if (row && !steps?.querySelector(':focus-visible')) highlight(rows.indexOf(row.target))
      }, { rootMargin: `-${line}px 0px -${window.innerHeight - line - 1}px` })
      rows.forEach(row => observer.observe(row))
    }
    observeReadingLine()
    window.addEventListener('resize', observeReadingLine)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', observeReadingLine)
    }
  }, [])

  return (
    <section id="metodo" className="method" aria-labelledby="method-title">
      <div className="shell">
        <div className="method-intro">
          <h2 id="method-title">{method.title[language]}<em>.</em></h2>
          <svg viewBox="0 0 360 336" width="360" height="336" aria-hidden="true">
            <defs>
              <pattern id="layer-grid" width="16" height="16" patternUnits="userSpaceOnUse">
                <path d="M16 0H0V16" stroke="currentColor" strokeOpacity=".32" fill="none" />
              </pattern>
              <linearGradient id="layer-side">
                <stop stopColor="#373a43" />
                <stop offset=".5" stopColor="#1d1e24" />
                <stop offset=".5" stopColor="#101116" />
                <stop offset="1" stopColor="#25272e" />
              </linearGradient>
              <rect id="plane" x="-96" y="-96" width="192" height="192" rx="11" />
            </defs>
            {method.steps.map((item, i) => (
              <g key={item.project} transform={`translate(164 ${90 + i * 31})`}
                style={{ '--assemble': (2.5 - i) * 25 + 'px' } as CSSProperties}>
                <g className={'method-layer' + (i === active ? ' is-active' : i < active ? ' is-above' : '')}>
                  <path d="M-131 0v8q0 4 5 6L-8 75q8 4 16 0l118-61q5-2 5-6V0"
                    fill="url(#layer-side)" stroke="currentColor" />
                  <g transform="scale(1 .52) rotate(45)">
                    <use href="#plane" fill="#111216" />
                    <use href="#plane" fill="currentColor" className="method-tint" />
                    <use href="#plane" fill="url(#layer-grid)" stroke="currentColor" strokeWidth="1.8" />
                    <use href="#plane" className="method-signal" fill="none" stroke="#fff2c0" strokeWidth="3" strokeDasharray="54 714" />
                    <path d="M-14 0H14M0 -14V14" stroke="currentColor" strokeWidth="3" />
                  </g>
                  <path d="M32 58l5-2m5-3 5-2m5-3 5-2" stroke="currentColor" strokeWidth="3" />
                  <path d="M134 0H160" stroke="currentColor" strokeDasharray="2 3" />
                  <text x="167" y="5" fill="currentColor">0{i + 1}</text>
                </g>
              </g>
            )).reverse()}
          </svg>
        </div>
        <ol ref={list}>
          {method.steps.map((item, index) => {
            const project = projects.find(p => p.id === item.project)
            if (!project) return null
            return (
              <li key={item.project} className={active === index ? 'is-current' : undefined}>
                <a href={href('/projetos/' + item.project)} onPointerEnter={event => { if (event.pointerType === 'mouse') highlight(index) }} onFocus={() => highlight(index)}>
                  <span aria-hidden="true">0{index + 1}</span>
                  <div>
                    <h3>{item.title[language]}</h3>
                    <p>{item.text[language]}</p>
                  </div>
                  <strong>{project.title[language]} <ArrowUpRight aria-hidden="true" size={16}/></strong>
                </a>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
