import copy from '@content/projectCopy.json'
import { useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'
import type { CaseDetail } from '@/data/projectCases'

// Coordinates describe the centres of nodes in a four-column grid.
const diagrams = {
  shared: {
    positions: [[1, 1], [3, 1], [3, 2], [2, 3], [2, 4]],
    lines: 'M1 .5 V2.5 H3 V.5 M2 2.5 V3.5',
  },
  remotedesk: {
    positions: [[1, 1], [1, 2], [2, 3], [3, 1], [1, 4], [3, 4]],
    lines: 'M1 .5 V3.5 H3 M1 2.5 H3 V.5',
  },
  'reoli-automator': {
    positions: [[2, 1], [2, 2], [2, 3], [2, 4], [2, 5]],
    lines: 'M2 .5 V4.5',
  },
}

export function CaseArchitecture({ id, nodes }: { id: string; nodes: CaseDetail['architecture'] }) {
  const { language, t } = useLanguage()
  const [selected, select] = useState(0)
  const layout = id === 'remotedesk' || id === 'reoli-automator' ? diagrams[id] : diagrams.shared
  const diagram = nodes.length === layout.positions.length ? layout : {
    positions: nodes.map((_, index) => [2, index + 1]),
    lines: 'M2 .5 V' + (nodes.length - .5),
  }
  const rows = Math.max(...diagram.positions.map(([, row]) => row))
  return <section className="study-system" id="architecture" data-reveal>
    <div>
      <h2>{copy.architecture[language]}</h2>
      <p>{copy.architectureHint[language]}</p>
      <div className="study-map" role="group" aria-label={copy.systemComponents[language]}>
        <svg viewBox={`0 0 4 ${rows}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={diagram.lines} vectorEffect="non-scaling-stroke" />
        </svg>
        {nodes.map((node, index) => {
          const [column, row] = diagram.positions[index]
          return <button key={index} style={{ gridColumn: `${column} / span 2`, gridRow: row }}
            aria-pressed={index === selected} aria-controls="component-info" onClick={() => select(index)}>
            {t(node.label)}
          </button>
        })}
      </div>
    </div>
    <div className="study-info" id="component-info" aria-live="polite" aria-atomic="true">
      <span className="study-label">{copy.component[language]} {selected + 1} / {nodes.length}</span>
      <h3>{t(nodes[selected].label)}</h3>
      <p>{t(nodes[selected].text)}</p>
    </div>
  </section>
}
