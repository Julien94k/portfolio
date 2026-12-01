import { expect, test } from '@playwright/test'

/** Frise du parcours : animée au défilement, figée et complète en mouvement réduit. */
async function rail(page: import('@playwright/test').Page) {
  await page.goto('/parcours/')
  return page.locator('ol.timeline').evaluate((ol) => {
    const style = getComputedStyle(ol, '::after')
    return { timeline: style.animationTimeline, name: style.animationName, content: style.content }
  })
}

test.describe('mouvement non réduit', () => {
  test.use({ reducedMotion: 'no-preference' })

  test('le rail est piloté par la frise', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'animation-timeline : Chromium seulement')
    const r = await rail(page)
    expect(r.timeline).toContain('--frise')
    expect(r.name).toBe('trace')
  })
})

test.describe('mouvement réduit', () => {
  test.use({ reducedMotion: 'reduce' })

  test('la frise reste statique et complète', async ({ page }) => {
    const r = await rail(page)
    expect(r.name).toBe('none')
    const trait = await page.locator('ol.timeline').evaluate((ol) => {
      const style = getComputedStyle(ol, '::before')
      return { content: style.content, height: parseFloat(style.height) }
    })
    expect(trait.content).not.toBe('none')
    expect(trait.height).toBeGreaterThan(0)
  })
})
