import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react'

import { deskAliases, deskObjects, findDeskObject, type DeskEntry, type DeskObjectKey, type DeskShot } from '../content/desk'
import { profile } from '../content/profile'
import { findProject } from '../content/projects'
import type { DeskEngine, Layout } from '../desk/engine'
import { getLightMode, subscribeLightMode } from '../light'
import { Link } from '../router/router'
import { PhoneFrame } from './DeviceFrames'
import { ProjectVisual } from './ProjectVisual'

/** Même requête que `desk.css` : sous 900 px ou en portrait, la fiche passe sous le bureau. */
const narrowQuery = '(max-width: 899px), (max-aspect-ratio: 1/1)'
const reducedQuery = '(prefers-reduced-motion: reduce)'
/** À changer après chaque `npm run affiches` : les affiches gardent leur nom et sont en cache 7 jours (Cloudflare, navigateurs). */
const posterVersion = '2026-12-27'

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
  const [zoom, setZoom] = useState<DeskShot | null>(null)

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
          lightMode: getLightMode,
          onPick: (key) => select(key, null, false),
          onHover: (key) => {
            for (const button of document.querySelectorAll<HTMLElement>('.hotspot')) {
              button.dataset.hover = String(button.dataset.object === key)
            }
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

  useEffect(() => subscribeLightMode(() => engineRef.current?.refreshLight()), [])

  useEffect(
    () => () => {
      engineRef.current?.destroy()
      engineRef.current = undefined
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

  // Capture agrandie : la fenêtre s’ouvre une fois l’image choisie rendue.
  useEffect(() => {
    if (zoom && !dialogRef.current?.open) dialogRef.current?.showModal()
  }, [zoom])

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
    <section className="desk" id="bureau" tabIndex={-1} aria-labelledby="hero-titre" data-object={selected ?? undefined} data-scene={scene}>
      <div className="desk-stage">
        <picture className="desk-poster">
          <source media={narrowQuery} srcSet={`/images/bureau-mobile.webp?v=${posterVersion}`} width={900} height={1000} />
          <img
            src={`/images/bureau.webp?v=${posterVersion}`}
            alt="Mon bureau en 3D : une enveloppe Tima, un manga et une figurine sur l’étagère, un clavier de piano, un téléphone, un carnet, deux écrans et un Raspberry Pi."
            width={1920}
            height={1477}
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <div className="desk-canvas" ref={hostRef} aria-hidden="true" />

        <div className="desk-identity enter">
          <h1 id="hero-titre">{profile.name}</h1>
          <p>Développeur full-stack Java, React et IA</p>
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
          <p>Sélectionnez un objet pour découvrir un projet.</p>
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
            <DeskVisual key={entry.key} entry={entry} onZoom={setZoom} />
            <p className="desk-detail">{entry.detail}</p>
            <ul className="desk-points">
              {entry.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <ul className="tags" aria-label="Technologies">
              {entry.stack.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
            <DeskLinks entry={entry} />
          </div>
        )}
      </section>

      <dialog
        className="desk-dialog"
        ref={dialogRef}
        aria-label={zoom ? `Capture agrandie : ${zoom.label}` : 'Capture agrandie'}
        onClose={() => setZoom(null)}
      >
        <form method="dialog">
          <button type="submit" className="button button-quiet">
            Fermer
          </button>
        </form>
        {zoom && (
          <figure>
            <img src={zoom.src} alt={zoom.alt} width={zoom.width} height={zoom.height} decoding="async" />
            <figcaption>{zoom.caption}</figcaption>
          </figure>
        )}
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

/** Les captures de la fiche, avec des miniatures quand il y en a plusieurs ; sinon le visuel de l’étude de cas. */
function DeskVisual({ entry, onZoom }: { entry: DeskEntry; onZoom: (shot: DeskShot) => void }) {
  const [index, setIndex] = useState(0)
  const shots = entry.shots ?? []
  const shot = shots[index]
  if (!shot) {
    const project = entry.project ? findProject(entry.project) : undefined
    return project ? <ProjectVisual project={project} /> : null
  }

  return (
    <div className="desk-gallery">
      <figure className={shot.phone ? 'desk-figure desk-figure-phone' : 'desk-figure'}>
        <button
          type="button"
          className="desk-zoom"
          onClick={() => onZoom(shot)}
          aria-label={`Agrandir la capture : ${shot.label}`}
        >
          {shot.phone ? (
            <PhoneFrame src={shot.src} alt="" width={shot.width} height={shot.height} />
          ) : (
            <img src={shot.src} alt="" width={shot.width} height={shot.height} loading="lazy" decoding="async" />
          )}
        </button>
        <figcaption>{shot.caption}</figcaption>
      </figure>
      {shots.length > 1 && (
        <div className="desk-thumbs" role="group" aria-label="Captures">
          {shots.map((item, position) => (
            <button
              key={item.src}
              type="button"
              aria-pressed={position === index}
              onClick={() => setIndex(position)}
            >
              <img src={item.src} alt="" width={item.width} height={item.height} loading="lazy" decoding="async" />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
