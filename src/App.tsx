import { useEffect, useRef } from 'react'
import { LanguageProvider } from '@/context/LanguageContext'
import { RouterProvider, useRouter } from '@/context/RouterContext'
import { ContextCursor } from '@/components/layout/ContextCursor'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { HomePage } from '@/pages/HomePage'
import { ProjectsPage } from '@/pages/ProjectsPage'
import { MediaPage } from '@/pages/MediaPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ResumePage } from '@/pages/ResumePage'
import { DesignSystemPreview } from '@/components/layout/DesignSystemPreview'

function AppRoute() {
  const { pathname } = useRouter()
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
      <main ref={main} id="main-content" tabIndex={-1} className="app-main">{pages[pathname] ?? <NotFoundPage />}</main>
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
