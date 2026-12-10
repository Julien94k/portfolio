import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from 'react'

import { Layout } from './components/Layout'
import { findProject } from './content/projects'
import { metaFor } from './meta'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ParcoursPage } from './pages/ParcoursPage'
import { ProjectPage } from './pages/ProjectPage'
import { useRouter } from './router/context'
import { Router } from './router/router'
import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/pages.css'
import './styles/forms.css'
import './styles/illustrations.css'
import './styles/desk.css'
import './styles/desk-anchors.css'
import './styles/motion.css'

// L’administration ne sert pas aux visiteurs : son code n’est téléchargé que sur /admin.
const AdminPage = lazy(() => import('./pages/AdminPage').then((module) => ({ default: module.AdminPage })))

const WebMcpPage = lazy(() => import('./pages/WebMcpPage').then((module) => ({ default: module.WebMcpPage })))

const adminFallback = (
  <section className="admin">
    <h1>Messages</h1>
    <p className="muted">Chargement…</p>
  </section>
)

const subscribeToNothing = () => () => {}

/**
 * Le pré-rendu et l’hydratation n’affichent que le repli : `renderToString` ne sait pas attendre un module
 * différé, et React signalerait une erreur en reprenant la page.
 */
function AdminRoute() {
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  )
  if (!hydrated) return adminFallback
  return (
    <Suspense fallback={adminFallback}>
      <AdminPage />
    </Suspense>
  )
}

const webMcpFallback = (
  <section className="admin">
    <h1>WebMCP</h1>
    <p className="muted">Chargement…</p>
  </section>
)

/** Même principe que l’administration : le pré-rendu et l’hydratation n’affichent que le repli. */
function WebMcpRoute() {
  const hydrated = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  )
  if (!hydrated) return webMcpFallback
  return (
    <Suspense fallback={webMcpFallback}>
      <WebMcpPage />
    </Suspense>
  )
}

function CurrentPage() {
  const { path } = useRouter()

  useEffect(() => {
    document.title = metaFor(path).title
  }, [path])

  if (path === '/') return <HomePage />
  if (path === '/parcours') return <ParcoursPage />
  if (path === '/admin') return <AdminRoute />
  if (path === '/webmcp') return <WebMcpRoute />
  const project = path.startsWith('/projets/') ? findProject(path.slice('/projets/'.length)) : undefined
  if (project) return <ProjectPage key={project.slug} project={project} />
  return <NotFoundPage />
}

export function App({ path }: { path: string }) {
  // Un client par rendu : au pré-rendu, rien ne doit fuiter d'une page à l'autre.
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } }),
  )

  return (
    <QueryClientProvider client={queryClient}>
      <Router initialPath={path}>
        <Layout>
          <CurrentPage />
        </Layout>
      </Router>
    </QueryClientProvider>
  )
}
