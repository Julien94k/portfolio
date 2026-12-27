import { describe, expect, it } from 'vitest'

import { deskDateForMode, resolveLight, solarLight, toggleLightMode } from './light'

const midi = new Date('2026-06-15T11:40:00+02:00')
const crepuscule = new Date('2026-06-15T21:30:00+02:00')
const minuit = new Date('2026-06-15T23:30:00+02:00')

describe('light', () => {
  it('distingue le jour, le crépuscule et la nuit selon la hauteur du soleil à Paris', () => {
    expect(solarLight(midi).phase).toBe('day')
    expect(solarLight(midi).night).toBe(false)

    expect(solarLight(crepuscule).phase).toBe('twilight')
    expect(solarLight(crepuscule).night).toBe(false)

    expect(solarLight(minuit).phase).toBe('night')
    expect(solarLight(minuit).night).toBe(true)
  })

  it('applique les modes manuels ou suit l’heure réelle en mode auto', () => {
    expect(resolveLight('auto', midi)).toBe('day')
    expect(resolveLight('auto', crepuscule)).toBe('twilight')
    expect(resolveLight('auto', minuit)).toBe('night')
    expect(resolveLight('day', minuit)).toBe('day')
    expect(resolveLight('night', midi)).toBe('night')
  })

  it('bascule immédiatement entre jour et nuit puis revient en auto sur la phase naturelle', () => {
    expect(toggleLightMode('day', midi)).toBe('night')
    expect(toggleLightMode('night', midi)).toBe('auto')

    expect(toggleLightMode('twilight', crepuscule)).toBe('night')
    expect(toggleLightMode('night', crepuscule)).toBe('auto')

    expect(toggleLightMode('night', minuit)).toBe('day')
    expect(toggleLightMode('day', minuit)).toBe('auto')
  })

  it('fournit au bureau 3D une heure cohérente avec le mode choisi', () => {
    expect(deskDateForMode('auto', midi)).toBe(midi)
    expect(solarLight(deskDateForMode('day', minuit)).phase).toBe('day')
    expect(solarLight(deskDateForMode('night', midi)).phase).toBe('night')
  })
})
