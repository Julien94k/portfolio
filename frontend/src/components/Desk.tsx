import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react'

import { deskAliases, deskObjects, findDeskObject, type DeskEntry, type DeskObjectKey } from '../content/desk'
import { profile, tools } from '../content/profile'
import { findProject } from '../content/projects'
import type { DeskEngine, Layout } from '../desk/engine'
import { Link } from '../router/router'
import { ProjectVisual } from './ProjectVisual'

/** Même requête que `desk.css` : sous 900 px ou en portrait, la fiche passe sous le bureau. */
const narrowQuery = '(max-width: 899px), (max-aspect-ratio: 1/1)'
const reducedQuery = '(prefers-reduced-motion: reduce)'

type SceneState = 'poster' | 'loading' | 'ready' | 'fallback'

/** Événements qui montrent que quelqu’un est là : la scène 3D ne se charge qu’au premier d’entre eux. */
const intentEvents = ['pointermove', 'pointerdown', 'keydown', 'scroll', 'wheel', 'touchstart'] as const

/**
 * L’accueil : mon bureau en 3D. Le HTML pré-généré montre une affiche de la scène, avec les étiquettes
 * à leur place. three.js n’est téléchargé qu’au premier signe d’activité, puis remplace l’affiche en
 * fondu. Sans WebGL, l’affiche reste et les fiches s’ouvrent quand même.
 */
export function Desk() {
  const hostRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const engineRef = useRef<DeskEngine | undefined>(undefined)
  const selectedRef = useRef<DeskObjectKey | null>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const focusHeading = useRef(false)

  const [scene, setScene] = useState<SceneState>('poster')
  const [selected, setSelected] = useState<DeskObjectKey | null>(null)
  const [entryKey, setEntryKey] = useState<string>('')
  const [time, setTime] = useState<{ label: string; iso: string } | null>(null)

  const object = selected ? findDeskObject(selected) : undefined
  const entry = object?.entries.find((item) => item.key === entryKey) ?? object?.entries[0]

  const select = useCallback((key: string, from: HTMLElement | null, keyboard: boolean) => {
    const alias = deskAliases[key]
    const target = findDeskObject(alias?.object ?? key)
    if (!target) return
    triggerRef.current = from ?? document.querySelector<HTMLElement>(`.hotspot[data-object="${target.key}"]`)
    focusHeading.current = keyboard
    selectedRef.current = target.key
    setSelected(target.key)
    setEntryKey(alias?.entry ?? target.entries[0].key)
    void engineRef.current?.focus(key, !keyboard)
  }, [])

  const close = useCallback((keyboard: boolean) => {
    if (!selectedRef.current) return
    selectedRef.current = null
    setSelected(null)
    void engineRef.current?.focus(null, !keyboard)
    if (keyboard) {
      const trigger = triggerRef.current
      requestAnimationFrame(() => trigger?.focus({ preventScroll: true }))
    }
  }, [])

  // Le chargement de la scène : au premier signe d’activité, ou dès qu’un objet est choisi.
  const startScene = useCallback(() => {
    if (engineRef.current || hostRef.current?.dataset.started) return
    const host = hostRef.current
    if (!host) return
    host.dataset.started = 'true'
    setScene('loading')
    import('../desk/engine')
      .then(({ startDesk }) => {
        const narrow = matchMedia(narrowQuery)
        const reduced = matchMedia(reducedQuery)
        const engine = startDesk({
          host,
          hotspots: () => [...document.querySelectorAll<HTMLElement>('.hotspot')],
          layout: (): Layout => (narrow.matches ? 'narrow' : 'wide'),
          reducedMotion: () => reduced.matches,
          initial: selectedRef.current,
          onPick: (key) => select(key, null, false),
          onHover: (key) => {
            for (const button of document.querySelectorAll<HTMLElement>('.hotspot')) {
              button.dataset.hover = String(button.dataset.object === key)
            }
          },
          onTime: ({ night }) => {
            document.documentElement.dataset.light = night ? 'night' : 'day'
          },
          onLost: () => {
            engineRef.current = undefined
            setScene('fallback')
          },
        })
        engineRef.current = engine
        narrow.addEventListener('change', engine.refresh)
        setScene('ready')
      })
      .catch((error: unknown) => {
        console.error('Scène du bureau indisponible', error)
        setScene('fallback')
      })
  }, [select])

  useEffect(() => {
    const start = () => {
      for (const name of intentEvents) window.removeEventListener(name, start)
      startScene()
    }
    for (const name of intentEvents) window.addEventListener(name, start, { passive: true })
    return () => {
      for (const name of intentEvents) window.removeEventListener(name, start)
    }
  }, [startScene])

  // L’heure de Paris, affichée dès l’arrivée, avec ou sans la scène.
  useEffect(() => {
    const format = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' })
    const tick = () => {
      const now = new Date()
      setTime({ label: format.format(now), iso: now.toISOString() })
    }
    tick()
    const timer = window.setInterval(tick, 30_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(
    () => () => {
      engineRef.current?.destroy()
      engineRef.current = undefined
      delete document.documentElement.dataset.light
    },
    [],
  )

  // Fiche ouverte : focus sur son titre au clavier ; en mobile, on la fait entrer à l’écran si besoin.
  useEffect(() => {
    if (!selected) return
    const panel = panelRef.current
    if (focusHeading.current) headingRef.current?.focus({ preventScroll: true })
    if (panel && matchMedia(narrowQuery).matches) {
      const box = panel.getBoundingClientRect()
      if (box.top > window.innerHeight - 160) {
        panel.scrollIntoView({ block: 'start', behavior: matchMedia(reducedQuery).matches ? 'auto' : 'smooth' })
      }
    }
  }, [selected])

  useEffect(() => {
    if (!selected) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !dialogRef.current?.open) close(true)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [selected, close])

  function onHotspot(event: ReactMouseEvent<HTMLButtonElement>, key: DeskObjectKey) {
    startScene()
    select(key, event.currentTarget, event.detail === 0)
  }

  return (
    <section className="desk" aria-labelledby="hero-titre" data-object={selected ?? undefined} data-scene={scene}>
      <div className="desk-stage">
        <picture className="desk-poster">
          <source media={narrowQuery} srcSet="/images/bureau-mobile.webp" width={900} height={1000} />
          <img
            src="/images/bureau.webp"
            alt="Mon bureau dessiné en 3D : une enveloppe Tima, un manga sur l’étagère, un clavier de piano, un téléphone, un carnet, deux écrans et un Raspberry Pi."
            width={1920}
            height={1477}
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <div className="desk-canvas" ref={hostRef} aria-hidden="true" />

        <div className="desk-identity enter">
          <h1 id="hero-titre">{profile.name}</h1>
          <p>Développeur full-stack Java et React</p>
        </div>

        <ul className="desk-hotspots" aria-label="Objets du bureau" hidden={selected !== null}>
          {deskObjects.map((item) => (
            <li key={item.key}>
              <button
                type="button"
                className="hotspot"
                data-object={item.key}
                aria-controls="bureau-fiche"
                onClick={(event) => onHotspot(event, item.key)}
              >
                <span aria-hidden="true" />
                {item.label}
              </button>
            </li>
          ))}
        </ul>

        {selected && (
          <button type="button" className="desk-back" onClick={(event) => close(event.detail === 0)}>
            <span aria-hidden="true">↖</span> Retour au bureau
          </button>
        )}

        <div className="desk-hud">
          <p>Choisissez un objet pour découvrir son projet.</p>
          {/* Place réservée dès le pré-rendu : l’heure arrive sans décaler le texte voisin. */}
          <time dateTime={time?.iso}>{time ? `Île-de-France · ${time.label}` : ''}</time>
        </div>
      </div>

      <section
        ref={panelRef}
        className="desk-panel"
        id="bureau-fiche"
        aria-labelledby="bureau-fiche-titre"
        hidden={!entry}
      >
        {object && entry && (
          <div className="desk-panel-body" key={object.key}>
            {object.group && (
              <div className="desk-switch" role="group" aria-label={object.group}>
                {object.entries.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={item.key === entry.key}
                    onClick={() => setEntryKey(item.key)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
            <p className="desk-type">{entry.type}</p>
            <h2 id="bureau-fiche-titre" ref={headingRef} tabIndex={-1}>
              {entry.title}
            </h2>
            <p className="desk-summary">{entry.summary}</p>
            <DeskVisual entry={entry} onZoom={() => dialogRef.current?.showModal()} />
            <p className="desk-detail">{entry.detail}</p>
            <ul className="tags" aria-label="Technologies">
              {entry.stack.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
            <DeskLinks entry={entry} />
          </div>
        )}
      </section>

      <dialog className="desk-dialog" ref={dialogRef} aria-label="Capture du dashboard">
        <form method="dialog">
          <button type="submit" className="button button-quiet">
            Fermer
          </button>
        </form>
        <figure>
          <img
            src="/images/dashboard-demo.webp"
            alt="Mon dashboard : services privés et publics en ligne, température du Raspberry Pi sur 24 heures, processeur, mémoire, stockage et connexion internet. Données de démonstration."
            width={1440}
            height={710}
            loading="lazy"
            decoding="async"
          />
          <figcaption>Mon dashboard, avec des données de démonstration.</figcaption>
        </figure>
      </dialog>
    </section>
  )
}

function DeskLinks({ entry }: { entry: DeskEntry }) {
  const project = entry.project ? findProject(entry.project) : undefined
  if (!project) return null
  return (
    <p className="desk-links">
      <Link href={`/projets/${project.slug}`} className="desk-study">
        Lire l’étude de cas
        <span className="arrow" aria-hidden="true">
          →
        </span>
      </Link>
      {project.links.map((link) => (
        <a key={link.href} href={link.href} className="lien">
          {link.label}
          <span className="arrow" aria-hidden="true">
            ↗
          </span>
        </a>
      ))}
    </p>
  )
}

function DeskVisual({ entry, onZoom }: { entry: DeskEntry; onZoom: () => void }) {
  const project = entry.project ? findProject(entry.project) : undefined
  if (project) return <ProjectVisual project={project} />

  switch (entry.visual) {
    case 'trad':
      return (
        <figure className="desk-figure desk-trad">
          <div className="desk-trad-pair">
            <div className="desk-trad-panel">
              <span lang="ja">おはよう</span>
            </div>
            <div className="desk-trad-panel">
              <span>Bonjour{' '}!</span>
            </div>
          </div>
          <figcaption>Exemple de traduction et de lettrage</figcaption>
        </figure>
      )
    case 'workflow':
      return (
        <ol className="desk-workflow" aria-label="Étapes du workflow de l’Atelier">
          <li>
            <strong>Idée</strong>
            <span>Je propose un sujet, ou je reprends une idée issue de la veille ou de mes audits.</span>
          </li>
          <li>
            <strong>Enquête et plan</strong>
            <span>Le chercheur rassemble les sources. L’architecte détaille les changements et les tests.</span>
          </li>
          <li>
            <strong>Validation du plan</strong>
            <span>Je réponds aux questions, je demande des corrections ou je donne mon feu vert.</span>
          </li>
          <li>
            <strong>Réalisation</strong>
            <span>Le codeur travaille sur une branche dédiée. Les vérifications encadrent ce qu’il peut modifier.</span>
          </li>
          <li>
            <strong>Relecture et aperçu</strong>
            <span>Un agent relit le diff. Je teste l’aperçu avant de valider la fusion.</span>
          </li>
          <li>
            <strong>Mise en ligne</strong>
            <span>Je valide le déploiement. Un contrôle de santé peut déclencher le retour arrière.</span>
          </li>
        </ol>
      )
    case 'infra':
      return (
        <div className="desk-infra">
          <section>
            <h3>Raspberry Pi 5</h3>
            <p>Docker héberge ce portfolio et ManGuessr. Un tunnel Cloudflare permet au public d’y accéder.</p>
            <p>L’Atelier, ClipShare, AI Radar et le dashboard restent accessibles sur mon réseau.</p>
          </section>
          <section>
            <h3>Dell Inspiron · Debian</h3>
            <p>Le Dell héberge trad-manga et un GitLab privé pour mes dépôts. J’accède aux outils privés par le réseau local ou WireGuard.</p>
          </section>
        </div>
      )
    case 'dashboard':
      return (
        <figure className="desk-figure desk-dashboard">
          <button type="button" className="desk-zoom" onClick={onZoom} aria-label="Agrandir la capture du dashboard">
            <img
              src="/images/dashboard-demo.webp"
              alt=""
              width={1440}
              height={710}
              loading="lazy"
              decoding="async"
            />
          </button>
          <figcaption>Mon dashboard, avec des données de démonstration.</figcaption>
        </figure>
      )
    case 'tools':
      return (
        <ul className="desk-tools">
          {tools.map((tool) => (
            <li key={tool.title}>
              <h3>{tool.title}</h3>
              <p>{tool.description}</p>
              <p className="tool-stack">{tool.stack}</p>
            </li>
          ))}
        </ul>
      )
    default:
      return null
  }
}
