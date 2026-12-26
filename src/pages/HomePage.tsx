import { useLanguage } from '@/context/LanguageContext'
import { SEO } from '@/components/common/SEO'
import { HeroSection } from '@/components/home/HeroSection'
import { AboutSection } from '@/components/home/AboutSection'
import { SelectedProjectsSection } from '@/components/home/SelectedProjectsSection'
import { StackSection } from '@/components/home/StackSection'
import { PurposeSection } from '@/components/home/PurposeSection'
import { ExperienceSection } from '@/components/home/ExperienceSection'
import { TechnicalProductionSection } from '@/components/home/TechnicalProductionSection'

export function HomePage() {
  const { href, language } = useLanguage()
  return (
    <div className="home">
      <SEO pageKey="home" />
      <HeroSection />
      <nav className="focus-links shell" aria-label={language === 'pt' ? 'Projetos por foco' : 'Projects by focus'}>
        <a href={href("/projetos?foco=fullstack")}>{language === 'pt' ? 'Ver trabalho Full Stack' : 'View Full Stack work'} ↗</a>
        <a href={href("/projetos?foco=ia")}>{language === 'pt' ? 'Ver trabalho de AI Engineering' : 'View AI Engineering work'} ↗</a>
      </nav>
      <AboutSection />
      <SelectedProjectsSection />
      <StackSection />
      <ExperienceSection />
      <PurposeSection />
      <TechnicalProductionSection />
    </div>
  )
}
