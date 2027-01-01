import labels from '@content/labels.json'
import { Download } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import '@/styles/resume-page.css'

export function ResumeDownloads() {
  const { language } = useLanguage()
  return <div className="resume-page__actions">
    {['PT', 'EN'].map(code => (
      <a key={code} className={'resume-page__button' + (language.toUpperCase() === code ? ' resume-page__button--primary' : '')}
        href={'/resume/Pedro-Lucas-Reis-FullStack-AI-Engineer-' + code + '.pdf'} download>
        <Download size={16} aria-hidden="true" />{labels.download[language]} PDF {code === 'PT' ? 'PT-BR' : code}
      </a>
    ))}
  </div>
}
