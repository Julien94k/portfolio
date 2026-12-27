import type { ReactNode } from 'react'

import { profile } from '../content/profile'
import { useSiteLight } from '../light'
import { useReveal } from '../motion'
import { useRouter } from '../router/context'
import { Link } from '../router/router'

const nav = [
  { href: '/#bureau', label: 'Projets' },
  { href: '/parcours', label: 'Parcours' },
  { href: '/#contact', label: 'Contact' },
]

export function Layout({ children }: { children: ReactNode }) {
  const { path } = useRouter()
  const { phase, ready, toggle } = useSiteLight()
  useReveal(path)

  const isNight = ready && phase === 'night'
  const toggleText = isNight ? 'Nuit' : 'Jour'
  const toggleLabel = ready
    ? isNight
      ? 'Nuit\u202f: passer en ambiance jour'
      : 'Jour\u202f: passer en ambiance nuit'
    : 'Jour\u202f: changer l’ambiance lumineuse'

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
          <div className="site-header-actions">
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
            <button
              type="button"
              className="theme-toggle"
              aria-label={toggleLabel}
              aria-pressed={isNight}
              onClick={toggle}
            >
              {isNight ? (
                <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
                  <path
                    d="M12.9 10.2A5.6 5.6 0 0 1 5.8 3.1a5.8 5.8 0 1 0 7.1 7.1Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
                  <circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  <path
                    d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
              )}
              <span className="theme-toggle-text">{toggleText}</span>
            </button>
          </div>
        </div>
      </header>
      <main id="contenu" tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer">
        <div className="wrap">
          <div className="site-footer-inner">
            <p>Dernière mise à jour le {__BUILD_DATE__}.</p>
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
