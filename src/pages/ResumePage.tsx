import { Download } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { SEO } from '@/components/common/SEO'
import { resume } from '@content/interfaceContent.json'
import '@/styles/resume-page.css'

export function ResumeDownloads() {
  const { language } = useLanguage()
  return <div className="resume-page__actions">
    {['PT', 'EN'].map(code => (
      <a key={code} className={'resume-page__button' + (language.toUpperCase() === code ? ' resume-page__button--primary' : '')}
        href={'/resume/Pedro-Lucas-Reis-FullStack-AI-Engineer-' + code + '.pdf'} download>
        <Download size={16} aria-hidden="true" />{language === 'pt' ? 'Baixar' : 'Download'} PDF {code === 'PT' ? 'PT-BR' : code}
      </a>
    ))}
  </div>
}

export function ResumePage() {
  const { language } = useLanguage()
  const cv = resume[language]
  const names = cv.config.section_names
  return (
    <div className="resume-page shell">
      <SEO pageKey="curriculum" />
      <header className="resume-page__intro">
        <h1>{language === 'pt' ? 'Currículo' : 'Resume'}</h1>
        <p className="resume-page__name">{cv.person.name}</p>
        <p>{cv.headline}</p>
        <ResumeDownloads />
        <small>{language === 'pt' ? 'Atualizado em 20/12/2026' : 'Updated Dec 20, 2026'}</small>
      </header>
      <h2>{names.summary}</h2><p>{cv.summary}</p>
      <h2>{names.skills}</h2>
      {Object.entries(cv.skills).map(([name, items]) => <p key={name}><strong>{name}</strong> · {items.join(', ')}</p>)}
      <h2>{names.experience}</h2>
      {cv.experience.map(job => <article key={job.dates}>
        <h3>{job.company}</h3><strong>{job.role}</strong><p>{job.dates}</p><p>{job.summary}</p>
        <ul>{job.bullets.map(text => <li key={text}>{text}</li>)}</ul>
      </article>)}
      <h2>{names.projects}</h2>
      {cv.projects.map(item => <article key={item.name}><h3>{item.name}</h3><p>{item.description}</p></article>)}
      <h2>{names.education}</h2>
      {cv.education.map(item => <p key={item.degree}>{item.degree} · {item.institution} · {item.dates}</p>)}
      <h2>{names.languages}</h2>
      {cv.languages.map(item => <p key={item.language}>{item.language} · {item.level}</p>)}
    </div>
  )
}
