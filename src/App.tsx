import { lazy, Suspense, useEffect, useRef } from 'react'
import { LanguageProvider } from '@/context/LanguageContext'
import { RouterProvider, useRouter } from '@/context/RouterContext'
import { ContextCursor } from '@/components/layout/ContextCursor'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { DesignSystemPreview } from '@/components/layout/DesignSystemPreview'

import { projects } from '@/data/projects'
import { SEO } from '@/components/common/SEO'

const ProjectsPage = import.meta.env.SSR
  ? (await import('@/pages/ProjectsPage')).ProjectsPage
  : lazy(() => import('@/pages/ProjectsPage').then(m => ({default: m.ProjectsPage})))
const MediaPage = import.meta.env.SSR
  ? (await import('@/pages/MediaPage')).MediaPage
  : lazy(() => import('@/pages/MediaPage').then(m => ({default: m.MediaPage})))
const ResumePage = import.meta.env.SSR
  ? (await import('@/pages/ResumePage')).ResumePage
  : lazy(() => import('@/pages/ResumePage').then(m => ({default: m.ResumePage})))
const ProjectCase = import.meta.env.SSR
  ? (await import('@/pages/ProjectCasePage')).ProjectCasePage
  : lazy(() => import('@/pages/ProjectCasePage').then(m => ({default: m.ProjectCasePage})))
const ArchiveCase = import.meta.env.SSR
  ? (await import('@/pages/ArchiveCase')).ArchiveCase
  : lazy(() => import('@/pages/ArchiveCase').then(m => ({default: m.ArchiveCase})))

function AppRoute() {
  const { pathname } = useRouter()
  const project = projects.find(p => pathname === '/projetos/' + p.id)
  const previous = useRef(pathname)
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    if (previous.current !== pathname && !window.location.hash) main.current?.focus({ preventScroll: true })
    previous.current = pathname
  }, [pathname])
  const pages: Record<string, React.ReactNode> = {
    '/': <HomePage />,
    '/projetos': <ProjectsPage />,
    '/midia-blog': <MediaPage />,
    '/notas': <MediaPage />,
    '/curriculo': <ResumePage />,
    '/resume': <ResumePage />,
    '/404': <NotFoundPage />,
    ...(import.meta.env.DEV ? { '/design-system': <DesignSystemPreview /> } : {}),
  }
  return (
    <div className="app-shell">
      <ContextCursor />
      <Header />
      <main ref={main} id="main-content" tabIndex={-1} className="app-main">{project ? <>
        <SEO pageKey="projects" project={project}/>
        <Suspense fallback={<div className="case-loading" aria-busy="true">{project.name}</div>}>
          {project.kind ? <ProjectCase id={project.id}/> : <ArchiveCase project={project}/>}
        </Suspense>
      </> : <Suspense fallback={<div className="case-loading" aria-busy="true" />}>
        {pages[pathname] ?? <NotFoundPage />}
      </Suspense>}</main>
      <div className="app-footer"><Footer /></div>
    </div>
  )
}

export function App({ initialPath }: { initialPath?: string } = {}) {
  return (
    <LanguageProvider initialPath={initialPath}>
      <RouterProvider initialPath={initialPath}><AppRoute /></RouterProvider>
    </LanguageProvider>
  )
}

export default App
