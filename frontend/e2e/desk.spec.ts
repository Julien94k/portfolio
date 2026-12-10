import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { deskObjects } from '../src/content/desk'

const wcag = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/** Le bureau 3D de l’accueil. Les fiches doivent marcher avec ou sans WebGL : la CI n’en a pas toujours. */
test.beforeEach(async ({ page }) => {
  await page.route('**/api/**', (request) => request.abort())
})

test('three.js ne se charge qu’au premier signe d’activité', async ({ page }) => {
  const engine: string[] = []
  page.on('request', (request) => {
    if (/\/assets\/engine-.*\.js$/.test(request.url())) engine.push(request.url())
  })
  await page.goto('/')
  await page.locator('html[data-motion]').waitFor({ state: 'attached' })
  await page.waitForTimeout(500)
  expect(engine).toEqual([])
  await expect(page.locator('.desk-poster img')).toBeVisible()

  await page.mouse.move(40, 300)
  await expect.poll(() => engine.length).toBe(1)
})

for (const object of deskObjects) {
  test(`l’objet ${object.label} ouvre sa fiche`, async ({ page }) => {
    await page.goto('/')
    await page.locator('html[data-motion]').waitFor({ state: 'attached' })
    await page.getByRole('button', { name: object.label, exact: true }).click()

    const panel = page.locator('#bureau-fiche')
    await expect(panel.getByRole('heading', { level: 2 })).toHaveText(object.entries[0].title)
    if (object.entries[0].project) {
      await expect(panel.getByRole('link', { name: /Lire l’étude de cas/ })).toHaveAttribute(
        'href',
        `/projets/${object.entries[0].project}`,
      )
    }
    for (const entry of object.entries.slice(1)) {
      await panel.getByRole('button', { name: entry.label, exact: true }).click()
      await expect(panel.getByRole('heading', { level: 2 })).toHaveText(entry.title)
    }

    await page.evaluate(() => document.documentElement.removeAttribute('data-motion'))
    await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== 'running'))
    const { violations } = await new AxeBuilder({ page }).include('.desk').withTags(wcag).analyze()
    expect(violations.map(({ id, nodes }) => `${id} : ${nodes.map((node) => node.target.join(' ')).join(', ')}`)).toEqual([])

    await page.getByRole('button', { name: 'Retour au bureau' }).click()
    await expect(panel).toBeHidden()
    await expect(page.getByRole('button', { name: object.label, exact: true })).toBeVisible()
  })
}

test('au clavier : focus sur la fiche, Échap revient à l’objet', async ({ page }) => {
  await page.goto('/')
  await page.locator('html[data-motion]').waitFor({ state: 'attached' })
  const tima = page.getByRole('button', { name: 'Tima', exact: true })
  await tima.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#bureau-fiche-titre')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.locator('#bureau-fiche')).toBeHidden()
  await expect(tima).toBeFocused()
})

test('les captures se changent par leurs miniatures et s’agrandissent', async ({ page }) => {
  await page.goto('/')
  await page.locator('html[data-motion]').waitFor({ state: 'attached' })
  await page.getByRole('button', { name: 'L’Atelier', exact: true }).click()

  const panel = page.locator('#bureau-fiche')
  const atelier = deskObjects.find((object) => object.key === 'atelier')!.entries[0]
  const thumbs = panel.getByRole('group', { name: 'Captures' }).getByRole('button')
  await expect(thumbs).toHaveCount(atelier.shots!.length)
  await thumbs.nth(1).click()
  await expect(thumbs.nth(1)).toHaveAttribute('aria-pressed', 'true')
  await expect(panel.locator('.desk-figure figcaption')).toHaveText(atelier.shots![1].caption)

  await panel.getByRole('button', { name: /Agrandir la capture/ }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('img')).toHaveAttribute('alt', atelier.shots![1].alt)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(panel).toBeVisible()
})

test('en étroit, le bureau reste en haut et la fiche s’ouvre en dessous', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'mise en page mobile')
  await page.goto('/')
  await page.locator('html[data-motion]').waitFor({ state: 'attached' })
  const viewport = page.viewportSize()!
  const stage = (await page.locator('.desk-stage').boundingBox())!
  expect(stage.height).toBeLessThanOrEqual(viewport.height * 0.65)

  await page.getByRole('button', { name: 'PianoLearn', exact: true }).click()
  const panel = (await page.locator('#bureau-fiche').boundingBox())!
  expect(panel.y).toBeGreaterThanOrEqual(stage.y + stage.height - 1)
  // La suite du site vient après la fiche, et la page défile normalement.
  const intro = (await page.locator('.intro').boundingBox())!
  expect(intro.y).toBeGreaterThan(panel.y + panel.height - 1)
})
