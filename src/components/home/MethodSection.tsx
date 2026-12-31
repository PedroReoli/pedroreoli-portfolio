import { type CSSProperties, useEffect, useEffectEvent, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { method } from '@content/interfaceContent.json'
import projects from '@content/projectShowcase.json'
import { useLanguage } from '@/context/LanguageContext'
import { useScrollSteps } from '@/hooks/useScrollSteps'
import { proposalFlow } from './proposalFlow'
import '@/styles/method.css'

export function MethodSection() {
  const { language, href } = useLanguage()
  const [example, showExample] = useState(false)
  const { ref, panel, current: active, select, swipe } = useScrollSteps(method.steps.length)
  const pt = language === 'pt'
  const read = useEffectEvent((index: number) => {
    if (!ref.current?.hasAttribute('data-pinned')) select(index)
  })
  const list = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const steps = list.current
    const section = ref.current
    if (!steps || !section) return
    section.setAttribute('data-interactive', '')
    if (typeof IntersectionObserver === 'undefined') return
    const visibility = new IntersectionObserver(([entry]) => {
      section.toggleAttribute('data-visible', entry.isIntersecting)
    })
    visibility.observe(section)
    const rows = Array.from(steps.children)
    let observer: IntersectionObserver
    function observeReadingLine() {
      observer?.disconnect()
      const line = Math.min(410, Math.round(window.innerHeight * .55))
      // Percentuais de rootMargin dependem da largura, inclusive no eixo vertical.
      observer = new IntersectionObserver(entries => {
        const row = entries.find(entry => entry.isIntersecting)
        if (row && !steps?.querySelector(':focus-visible')) read(rows.indexOf(row.target))
      }, { rootMargin: `-${line}px 0px -${window.innerHeight - line - 1}px` })
      rows.forEach(row => observer.observe(row))
    }
    observeReadingLine()
    window.addEventListener('resize', observeReadingLine)
    return () => {
      section.removeAttribute('data-interactive')
      visibility.disconnect()
      observer.disconnect()
      window.removeEventListener('resize', observeReadingLine)
    }
  }, [ref])

  return (
    <section ref={ref} data-scroll-steps="" id="metodo" className="method" aria-labelledby="method-title">
      <div ref={panel} className="shell">
        <div className="method-intro" {...swipe}>
          <h2 id="method-title">{method.title[language]}<em>.</em></h2>
          <svg viewBox="-6 -6 378 352" width="378" height="352" aria-hidden="true"
            className={active === method.steps.length - 1 ? 'is-complete' : undefined}
            style={{ '--level': active } as CSSProperties}>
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
            <path d="M318 90v155" stroke="currentColor" strokeDasharray="2 4" />
            <g className="method-beacon" fill="var(--accent)">
              <circle cx="318" cy="90" r="4"/>
              <circle key={active} className="method-wave" cx="318" cy="90" r="10" opacity=".2"/>
            </g>
            {method.steps.map((item, i) => (
              <g key={item.project} transform={`translate(160 ${90 + i * 31})`}
                style={{ '--assemble': (2.5 - i) * 19 + 'px' } as CSSProperties}>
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
                  <text x="182" y="5" fill="currentColor">0{i + 1}</text>
                </g>
                <path className={active === i ? 'is-active' : ''} d={active === method.steps.length - 1
                  ? `M130 ${(2.5 - i) * 19}L152 0`
                  : `M${active === i ? 111 : 130} ${i < active ? -12 : i === active ? -3 : 10}L152 0`} stroke="currentColor" strokeDasharray="2 3" />
              </g>
            )).reverse()}
          </svg>
        </div>
        <div className="method-story">
          <div className="method-controls">
            <div role="group" aria-label={pt ? 'Visualização' : 'View'}>
              <button type="button" aria-pressed={!example} onClick={() => showExample(false)}>
                {pt ? 'Meu processo' : 'My process'}
              </button>
              <button type="button" aria-pressed={example} onClick={() => showExample(true)}>
                {pt ? 'Fluxo do Propose' : 'Propose flow'}
              </button>
            </div>
            <span aria-hidden="true">0{active + 1} / 0{method.steps.length}</span>
          </div>
          <ol ref={list} aria-label={example
            ? (pt ? 'Exemplo de salvamento de uma proposta' : 'Example of saving a proposal')
            : method.title[language]}>
            {method.steps.map((item, index) => {
              const step = example ? proposalFlow[index] : item
              const project = projects.find(p => p.id === item.project)
              const current = active === index
              return (
                <li key={item.project} className={current ? 'is-current' : undefined}>
                  <h3>
                    <button type="button" aria-pressed={current} onClick={() => select(index)}>
                      <span aria-hidden="true">0{index + 1}</span>{step.title[language]}
                    </button>
                  </h3>
                  {example ? <strong>{proposalFlow[index].tech}</strong> :
                    <a href={href('/projetos/' + item.project)}
                      onPointerEnter={event => {
                        if (event.pointerType === 'mouse' && !ref.current?.hasAttribute('data-pinned')) select(index)
                      }}
                      onFocus={event => {
                        // Um clique no case não deve deslocar o link antes de abrir.
                        if (!ref.current?.hasAttribute('data-pinned') || event.currentTarget.matches(':focus-visible')) select(index)
                      }}>
                      {project?.title[language]} <ArrowUpRight aria-hidden="true" size={16}/>
                    </a>}
                  <p>{step.text[language]}</p>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
