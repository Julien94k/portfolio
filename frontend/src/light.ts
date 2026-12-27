import { useEffect, useState } from 'react'
import { getPosition } from 'suncalc'

export type LightPhase = 'day' | 'twilight' | 'night'
export type LightMode = 'auto' | 'day' | 'night'

/** Coordonnées de Paris, identiques à la scène 3D du bureau (`desk/scene.js`). */
export const PARIS = { lat: 48.8566, longitude: 2.3522 } as const

const STORAGE_KEY = 'portfolio-light-mode'
const DAY_REFERENCE = new Date('2026-06-15T11:40:00+02:00')
const NIGHT_REFERENCE = new Date('2026-06-15T23:30:00+02:00')

/** Même courbe d’interpolation cubique que `THREE.MathUtils.smoothstep`, sans importer three.js. */
function smoothstep(value: number, min: number, max: number): number {
  if (value <= min) return 0
  if (value >= max) return 1
  const t = (value - min) / (max - min)
  return t * t * (3 - 2 * t)
}

export interface SolarState {
  phase: LightPhase
  night: boolean
  daylight: number
  twilight: number
  altitude: number
}

/**
 * Calcule la lumière naturelle à Paris pour une date donnée, avec le même seuil de nuit
 * (`daylight < 0.44`) que la scène 3D du bureau (`desk/scene.js`).
 */
export function solarLight(date: Date): SolarState {
  // suncalc v2 renvoie déjà la hauteur du soleil en degrés.
  const altitude = getPosition(date, PARIS.lat, PARIS.longitude).altitude
  const daylight = smoothstep(altitude, -9, 10)
  const twilight = 1 - smoothstep(Math.abs(altitude - 1), 0, 10)
  const night = daylight < 0.44
  const phase: LightPhase = night ? 'night' : twilight > 0.35 ? 'twilight' : 'day'
  return { phase, night, daylight, twilight, altitude }
}

export function resolveLight(mode: LightMode, date: Date): LightPhase {
  if (mode === 'day') return 'day'
  if (mode === 'night') return 'night'
  return solarLight(date).phase
}

/** Date utilisée par le moteur 3D : heure réelle en mode auto, ou horaire fixe si le visiteur bascule. */
export function deskDateForMode(mode: LightMode, now: Date): Date {
  if (mode === 'day') return DAY_REFERENCE
  if (mode === 'night') return NIGHT_REFERENCE
  return now
}

/**
 * Chaque clic bascule immédiatement entre jour et nuit, sans clic « mort » : revenir vers la phase
 * naturelle de Paris rétablit le mode automatique.
 */
export function toggleLightMode(currentPhase: LightPhase, date: Date): LightMode {
  const natural = solarLight(date).phase
  const wantNight = currentPhase !== 'night'
  if (wantNight) return natural === 'night' ? 'auto' : 'night'
  return natural === 'night' ? 'day' : 'auto'
}

let currentMode: LightMode = 'auto'
const listeners = new Set<() => void>()

function readStoredMode(): LightMode {
  try {
    const value = window.sessionStorage.getItem(STORAGE_KEY)
    if (value === 'day' || value === 'night' || value === 'auto') return value
  } catch {
    // Stockage bloqué en navigation privée stricte : on reste en mode auto.
  }
  return 'auto'
}

function writeStoredMode(mode: LightMode): void {
  try {
    if (mode === 'auto') window.sessionStorage.removeItem(STORAGE_KEY)
    else window.sessionStorage.setItem(STORAGE_KEY, mode)
  } catch {
    // Stockage indisponible : le choix reste actif en mémoire pour la page.
  }
}

export function getLightMode(): LightMode {
  return currentMode
}

export function setLightMode(mode: LightMode): void {
  if (currentMode === mode) return
  currentMode = mode
  if (typeof window !== 'undefined') writeStoredMode(mode)
  for (const listener of listeners) listener()
}

export function subscribeLightMode(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Synchronise `html[data-light]` sur toutes les pages selon l’heure de Paris (ou le choix manuel)
 * et retourne l’état courant pour le bouton de la barre de navigation.
 */
export function useSiteLight(): { mode: LightMode; phase: LightPhase; ready: boolean; toggle: () => void } {
  const [mode, setMode] = useState<LightMode>('auto')
  const [phase, setPhase] = useState<LightPhase>('day')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    currentMode = readStoredMode()
    const sync = () => {
      const nextPhase = resolveLight(currentMode, new Date())
      document.documentElement.dataset.light = nextPhase
      setMode(currentMode)
      setPhase(nextPhase)
      setReady(true)
    }

    sync()
    const unsubscribe = subscribeLightMode(sync)
    const timer = window.setInterval(sync, 60_000)
    const onVisible = () => {
      if (!document.hidden) sync()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      unsubscribe()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  const toggle = () => {
    const next = toggleLightMode(phase, new Date())
    setLightMode(next)
  }

  return { mode, phase, ready, toggle }
}
