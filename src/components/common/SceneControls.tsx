import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'

type Props = {
  index: number
  count: number
  label: string
  select: (index: number) => void
}

export function SceneControls({ index, count, label, select }: Props) {
  const { language } = useLanguage()
  const move = (distance: number) => select((index + distance + count) % count)
  return (
    <div className="scene-controls" role="group" aria-label={label} onKeyDown={event => {
      if (event.key === 'ArrowLeft') move(-1)
      if (event.key === 'ArrowRight') move(1)
    }}>
      <button type="button" aria-label={language === 'pt' ? 'Anterior' : 'Previous'} onClick={() => move(-1)}>
        <ArrowLeft size={19} />
      </button>
      <span aria-live="polite">{String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}</span>
      <button type="button" aria-label={language === 'pt' ? 'Próximo' : 'Next'} onClick={() => move(1)}>
        <ArrowRight size={19} />
      </button>
    </div>
  )
}
