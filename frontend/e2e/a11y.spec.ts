import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { projects } from '../src/content/projects'
import { metaFor, notFoundMeta } from '../src/meta'

const routes = ['/', '/parcours', '/webmcp', ...projects.map((project) => `/projets/${project.slug}`), '/admin', '/404']

const wcag = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/**
 * `vite preview` ne sert `dossier/index.html` qu'avec la barre finale (sans elle, il renvoie l'accueil),
 * et la page 404 est le fichier `404.html`.
 */
function previewUrl(route: string) {
  return route === '/' || route === '/404' ? route : `${route}/`
}

for (const route of routes) {
  test(`accessibilité de ${route}`, async ({ page }) => {
    // Aucune API pendant les tests : les mesures du Pi passent à « Hors ligne ».
    await page.route('**/api/**', (request) => request.abort())

    const response = await page.goto(previewUrl(route))
    const { title } = route === '/404' ? notFoundMeta : metaFor(route)
    // Le HTML reçu doit être celui de la page visée, et non un repli du serveur sur l'accueil.
    expect(await response?.text()).toContain(`<title>${title}</title>`)

    // `data-motion` signale que React a pris la main. On le retire ensuite : il masque les sections pas
    // encore vues au défilement, qu'axe ignorerait.
    await page.locator('html[data-motion]').waitFor()
    await page.evaluate(() => document.documentElement.removeAttribute('data-motion'))
    // Les halos de `body::before` empêchent axe de calculer le moindre contraste : sans eux, il mesure le
    // texte sur le fond de la page. Le contraste sur les halos se contrôle à la main.
    await page.addStyleTag({ content: 'body::before { display: none }' })
    if (route === '/') await expect(page.getByText('Hors ligne')).toBeVisible()
    // L’administration est chargée à la demande : axe doit voir le formulaire, pas le repli.
    if (route === '/admin') await expect(page.getByLabel('Identifiant')).toBeVisible()
    // Même chose pour la page WebMCP, chargée à la demande.
    if (route === '/webmcp') await expect(page.getByTestId('webmcp-mode')).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== 'running'))

    const { violations } = await new AxeBuilder({ page }).withTags(wcag).analyze()

    const report = violations.flatMap(({ id, impact, help, helpUrl, nodes }) =>
      nodes.map((node) => `${id} (${impact}) sur ${node.target.join(' ')} : ${help}. ${helpUrl}`),
    )
    expect(report).toEqual([])
  })
}

const ambiances = [
  { label: 'jour', phase: 'day', time: '2026-06-15T11:40:00+02:00' },
  { label: 'crépuscule', phase: 'twilight', time: '2026-06-15T21:30:00+02:00' },
  { label: 'nuit', phase: 'night', time: '2026-06-15T23:30:00+02:00' },
] as const

for (const ambiance of ambiances) {
  test(`contrastes et thème ${ambiance.label} sur l’accueil, le parcours et une étude de cas`, async ({ page }) => {
    await page.route('**/api/**', (request) => request.abort())
    await page.clock.setFixedTime(new Date(ambiance.time))

    for (const route of ['/', '/parcours', '/projets/tima']) {
      await page.goto(previewUrl(route))
      await page.locator('html[data-motion]').waitFor()
      await expect(page.locator('html')).toHaveAttribute('data-light', ambiance.phase)
      await page.evaluate(() => document.documentElement.removeAttribute('data-motion'))
      await page.addStyleTag({ content: 'body::before { display: none }' })
      await page.evaluate(() => document.fonts.ready)
      await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== 'running'))

      const { violations } = await new AxeBuilder({ page }).withTags(wcag).analyze()
      const report = violations.flatMap(({ id, impact, help, helpUrl, nodes }) =>
        nodes.map((node) => `${id} (${impact}) sur ${node.target.join(' ')} : ${help}. ${helpUrl}`),
      )
      expect(report).toEqual([])
    }
  })
}

test('la bascule jour / nuit de la barre suit la navigation', async ({ page }) => {
  await page.route('**/api/**', (request) => request.abort())
  await page.clock.setFixedTime(new Date('2026-06-15T11:40:00+02:00'))

  await page.goto('/')
  await page.locator('html[data-motion]').waitFor()
  await expect(page.locator('html')).toHaveAttribute('data-light', 'day')

  const toggle = page.getByRole('button', { name: /passer en ambiance nuit/i })
  await toggle.click()
  await expect(page.locator('html')).toHaveAttribute('data-light', 'night')
  await expect(page.getByRole('button', { name: /passer en ambiance jour/i })).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('link', { name: 'Parcours', exact: true }).click()
  await expect(page).toHaveURL(/\/parcours$/)
  await expect(page.locator('html')).toHaveAttribute('data-light', 'night')

  await page.getByRole('button', { name: /passer en ambiance jour/i }).click()
  await expect(page.locator('html')).toHaveAttribute('data-light', 'day')
})
