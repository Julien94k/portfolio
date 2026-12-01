import { expect, test } from '@playwright/test'

test('le polyfill expose les outils après un clic', async ({ page }) => {
  const problems: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text())
  })
  page.on('pageerror', (error) => problems.push(error.message))

  const response = await page.goto('/webmcp/')
  const html = (await response?.text()) ?? ''
  // CSP stricte : aucun script en ligne dans le HTML pré-rendu.
  expect(html).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/)

  await page.locator('html[data-motion]').waitFor()
  const mode = page.getByTestId('webmcp-mode')
  await expect(mode).toHaveText('absent')

  await page.getByRole('button', { name: 'Activer le polyfill' }).click()
  await expect(mode).toHaveText('polyfill')

  const result = await page.evaluate(async () => {
    const context = document.modelContext!
    const tools = await context.getTools()
    const list = tools.find((tool) => tool.name === 'list_projects')!
    return { names: tools.map((tool) => tool.name).sort(), output: await context.executeTool(list) }
  })
  expect(result.names).toEqual(['get_project', 'get_public_links', 'list_projects'])
  expect(JSON.parse(result.output).projects.length).toBeGreaterThan(0)

  expect(problems.filter((text) => /content security policy/i.test(text))).toEqual([])
})
