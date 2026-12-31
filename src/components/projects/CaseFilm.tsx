import { Play } from 'lucide-react'
import { useState } from 'react'
import { useLanguage } from '@/context/LanguageContext'

export function CaseFilm({ id, title }: { id: 'propose' | 'agentown'; title: string }) {
  const { language } = useLanguage()
  const en = language === 'en'
  const [orientation, setOrientation] = useState<'vertical' | 'wide'>()
  const [error, setError] = useState(false)
  const portrait = orientation === 'vertical'
  const dir = '/images/work/' + id
  const suffix = en ? '-en' : ''
  const base = id === 'propose' ? 'https://propose-sable.vercel.app/propose' : 'https://agentown-theta.vercel.app/filme'
  const cut = id === 'propose' ? (portrait ? '-mobile-video' : '-video') : (portrait ? '-vertical' : '')
  const label = (en ? 'Watch the video · ' : 'Assistir ao vídeo · ') + title
  const poster = dir + (portrait ? '/mobile.webp' : '/cover.webp')
  return <section className="study-film" id="video" aria-label={label}>
    {orientation && !error ?
      <video controls playsInline preload="none" crossOrigin="anonymous" muted autoPlay
        src={base + cut + suffix + '.mp4'} aria-label={label} poster={poster} onError={() => setError(true)}
        ref={player => { player?.focus({ preventScroll: true }) }}>
        <track kind="captions" src={base + suffix + '.vtt'} srcLang={en ? 'en' : 'pt-BR'}
          label={en ? 'English' : 'Português'} default />
      </video> :
      <button aria-label={label} onClick={() => {
        setOrientation(matchMedia('(max-width: 700px) and (orientation: portrait)').matches ? 'vertical' : 'wide')
        setError(false)
      }}>
        <picture>
          <source media="(max-width: 700px) and (orientation: portrait)" srcSet={dir + '/mobile.webp'} />
          <img loading="lazy" src={dir + '/cover.webp'} alt="" />
        </picture>
        <span><Play size={19} fill="currentColor" /> {error ? (en ? 'Retry' : 'Tentar novamente') : label}</span>
      </button>}
    {error && <p role="alert">{en ? 'Could not play the video.' : 'Não foi possível reproduzir o vídeo.'}</p>}
  </section>
}
