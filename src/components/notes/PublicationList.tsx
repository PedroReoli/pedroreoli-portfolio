import labels from '@content/labels.json'
import { useRef, useState } from 'react'
import { SceneControls } from '@/components/common/SceneControls'
import { Icon } from '@/components/common/SiteIcon'
import { interfaceContent } from '@/data/content'
import type { Language, TechnicalPublication } from '@/types/content'

interface PublicationListProps {
  publications: TechnicalPublication[]
  language: Language
}

export function PublicationList({ publications, language }: PublicationListProps) {
  const externalLabel = interfaceContent.mediaArchive[language].externalLabel

  const list = useRef<HTMLDivElement>(null)
  const [current, select] = useState(0)
  function reveal(index: number) {
    const rail = list.current
    if (rail) rail.scrollTo({ left: rail.clientWidth * index })
  }

  return (
    <>
      <SceneControls label={labels.publications[language]} index={current}
        count={publications.length} select={reveal} />
      <div className="notes-publications" ref={list} onScroll={({ currentTarget }) => {
        if (currentTarget.clientWidth) select(Math.round(currentTarget.scrollLeft / currentTarget.clientWidth))
      }}>
        <span className="sr-only" id="notes-publication-external">{externalLabel}</span>
        {publications.map(({ id, category, title, highlights, links }, index) => (
          <article className="notes-publication" id={id} key={id} aria-labelledby={`${id}-title`}>
            <div className="publication-title">
              <span className="publication-folio" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <p className="notes-references__category">{category[language]}</p>
              <h3 id={`${id}-title`}>{title[language]}</h3>
            </div>
            <ul className="notes-publication__highlights">
              {highlights.map(highlight => <li key={highlight.pt}>{highlight[language]}</li>)}
            </ul>
            <ul className="notes-publication__links">
              {links.map(({ href, label }) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-describedby="notes-publication-external">
                    {label[language]}<Icon name="arrow-up-right" size={16} />
                  </a>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </>
  )
}
