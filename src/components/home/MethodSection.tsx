import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { method } from '@content/interfaceContent.json'
import projects from '@content/projectShowcase.json'
import { useLanguage } from '@/context/LanguageContext'
import '@/styles/method.css'

export function MethodSection() {
  const { language, href } = useLanguage()
  const [active, highlight] = useState(0)
  return (
    <section id="metodo" className="method" aria-labelledby="method-title">
      <div className="shell">
        <div className="method-intro">
          <h2 id="method-title">{method.title[language]}<em>.</em></h2>
          <svg viewBox="0 0 300 288" width="300" height="288" aria-hidden="true">
            <defs>
              <pattern id="layer-grid" width="12" height="12" patternUnits="userSpaceOnUse">
                <path d="M12 0H0V12" stroke="currentColor" strokeOpacity=".43" fill="none" />
              </pattern>
              <g id="layer">
                <rect x="-84" y="-84" width="168" height="168" rx="10" fill="var(--night)" fillOpacity=".84" />
                <rect x="-84" y="-84" width="168" height="168" rx="10" fill="url(#layer-grid)" stroke="currentColor" strokeWidth="1.5" />
                <path d="M-12 0H12M0 -12V12" stroke="currentColor" strokeWidth="3" />
              </g>
            </defs>
            {method.steps.map((item, i) => (
              <g key={item.project} transform={`translate(130 ${74 + i * 28})`} className={active === i ? 'is-active' : undefined}>
                <use href="#layer" transform="scale(1 .54) rotate(45)" />
                <path d="M114 0H143" stroke="currentColor" strokeDasharray="2 2" />
                <text x="150" y="4" fill="currentColor">0{i + 1}</text>
              </g>
            )).reverse()}
          </svg>
        </div>
        <ol>
          {method.steps.map((item, index) => {
            const project = projects.find(p => p.id === item.project)
            if (!project) return null
            return (
              <li key={item.project}>
                <a href={href('/projetos/' + item.project)} onMouseEnter={() => highlight(index)} onFocus={() => highlight(index)}>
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
