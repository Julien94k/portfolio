import type { ReactNode } from 'react'

import { profile } from '../content/profile'
import { useReveal } from '../motion'
import { useRouter } from '../router/context'
import { Link } from '../router/router'

const nav = [
  { href: '/#projets', label: 'Projets' },
  { href: '/parcours', label: 'Parcours' },
  { href: '/#contact', label: 'Contact' },
]

export function Layout({ children }: { children: ReactNode }) {
  const { path } = useRouter()
  useReveal(path)

  return (
    <>
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <header className="site-header">
        <div className="wrap site-header-inner">
          <Link href="/" className="site-name">
            <span className="monogram" aria-hidden="true">
              JL
            </span>
            <span className="site-name-text">{profile.name}</span>
          </Link>
          <nav aria-label="Sections">
            <ul>
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="nav-link"
                    aria-current={item.href === path ? 'page' : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main id="contenu" tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer">
        <div className="wrap">
          <div className="site-footer-inner">
            <p>Servi depuis un Raspberry Pi 5 posé chez moi. Mis à jour le {__BUILD_DATE__}.</p>
            <div className="site-footer-links">
              <a href={profile.repository}>Code source du site</a>
              <a href={profile.linkedin}>LinkedIn</a>
              <a href={profile.github}>GitHub</a>
              <Link href="/webmcp">WebMCP</Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}
