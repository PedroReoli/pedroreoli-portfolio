import { Suspense } from 'react'
import '@/styles/home-flow.css'
import labels from '@content/labels.json'
import { useLanguage } from '@/context/LanguageContext'
import { SEO } from '@/components/common/SEO'
import { HeroSection } from '@/components/home/HeroSection'
import { AboutSection } from '@/components/home/AboutSection'
import { SelectedProjectsSection } from '@/components/home/SelectedProjectsSection'
import { StackSection } from '@/components/home/StackSection'
import { PurposeSection } from '@/components/home/PurposeSection'
import { MethodSection } from '@/components/home/MethodSection'
import { ExperienceSection } from '@/components/home/ExperienceSection'
import { TechnicalProductionSection } from '@/components/home/TechnicalProductionSection'

export function HomePage() {
  const { href, language } = useLanguage()
  return (
    <div className="home">
      <SEO pageKey="home" />
      <HeroSection />
      <Suspense fallback={null}><SelectedProjectsSection /></Suspense>
      <nav className="focus-links shell" aria-label={labels.focus[language]}>
        <a href={href("/projetos?foco=fullstack")}>{labels.fullStack[language]} ↗</a>
        <a href={href("/projetos?foco=ia")}>{labels.ai[language]} ↗</a>
      </nav>
      <Suspense fallback={null}>
        <AboutSection />
        <StackSection />
      </Suspense>
      <Suspense fallback={null}>
        <ExperienceSection />
        <MethodSection />
        <PurposeSection />
        <TechnicalProductionSection />
      </Suspense>
    </div>
  )
}
