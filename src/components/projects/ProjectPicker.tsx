import { ChevronDown } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import type projects from '@content/projectShowcase.json'

type Props = {
  items: typeof projects
  index: number
  select: (index: number) => void
}

export function ProjectPicker({ items, index, select }: Props) {
  const { language } = useLanguage()
  return (
    <label className="project-picker">
      <span>{language === 'pt' ? 'Escolher projeto' : 'Choose project'}</span>
      <select value={index} onChange={event => select(Number(event.target.value))}>
        {items.map((item, i) => (
          <option key={item.id} value={i}>{item.title[language]}</option>
        ))}
      </select>
      <ChevronDown size={18} aria-hidden="true" />
    </label>
  )
}
