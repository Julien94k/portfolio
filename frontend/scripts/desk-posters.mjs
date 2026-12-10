// Affiches du bureau 3D : ce que l’accueil montre avant que three.js soit chargé, et la position des
// étiquettes sur ces affiches. À relancer après toute modification de la scène ou de son cadrage :
//   npm run build && npm run affiches
// Le script sert `dist` avec `vite preview`, ouvre l’accueil dans Chromium (rendu WebGL logiciel), fige
// l’horloge sur une fin de matinée, puis écrit public/images/bureau*.webp et src/styles/desk-anchors.css.
// Changer ensuite `posterVersion` dans src/components/Desk.tsx, sinon le cache sert l’ancienne affiche.
import { spawn } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const port = 4174
const base = `http://127.0.0.1:${port}`

// Formats des affiches : ils doivent rester ceux de `overview` (desk/engine.ts) et de desk.css.
const layouts = [
  { name: 'large', file: 'bureau.webp', width: 1920, height: 1477, viewport: { width: 1300, height: 1060 }, stage: [1300, 1000] },
  { name: 'étroit', file: 'bureau-mobile.webp', width: 900, height: 1000, viewport: { width: 450, height: 900 }, stage: [450, 500] },
]

const server = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
  cwd: root,
  stdio: 'ignore',
})
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] })

try {
  await waitForServer()
  const anchors = []
  for (const layout of layouts) {
    const [stageWidth, stageHeight] = layout.stage
    const scale = layout.width / stageWidth
    const page = await browser.newPage({ viewport: layout.viewport, deviceScaleFactor: scale })
    await page.clock.setFixedTime(new Date('2026-06-15T11:40:00+02:00'))
    await page.goto(`${base}/`)
    await page.addStyleTag({
      content: `.desk-stage { height: ${stageHeight}px !important; min-height: 0 !important; max-height: none !important }`,
    })
    await page.locator('html[data-motion]').waitFor({ state: 'attached' })
    await page.mouse.move(20, 300)
    await page.mouse.move(30, 310)
    await page.locator('.desk[data-scene="ready"]').waitFor({ timeout: 120_000 })
    await page.waitForTimeout(1000)

    const box = await page.locator('.desk-stage').boundingBox()
    if (Math.round(box.width) !== stageWidth || Math.round(box.height) !== stageHeight) {
      throw new Error(`Scène ${layout.name} : ${box.width}×${box.height} au lieu de ${stageWidth}×${stageHeight}`)
    }
    const spots = await page.locator('.hotspot').evaluateAll((buttons) =>
      buttons.map((button) => ({ key: button.dataset.object, left: parseFloat(button.style.left), top: parseFloat(button.style.top) })),
    )
    anchors.push({
      layout,
      spots: spots.map(({ key, left, top }) => ({
        key,
        x: Math.round((left - stageWidth / 2) * scale),
        y: Math.round((top - stageHeight / 2) * scale),
      })),
    })

    await page.addStyleTag({ content:
        '.desk-canvas { transition: none !important; opacity: 1 !important } .desk-identity, .desk-hud, .desk-hotspots { visibility: hidden !important }' })
    const png = await page.locator('.desk-canvas').screenshot({ animations: 'disabled' })
    // Chromium encode le WebP lui-même : aucune dépendance d’image à installer.
    const webp = await page.evaluate(async ([data, width, height]) => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d').drawImage(image, 0, 0, width, height)
      return canvas.toDataURL('image/webp', 0.8).split(',')[1]
    }, [png.toString('base64'), layout.width, layout.height])
    const out = join(root, 'public/images', layout.file)
    await writeFile(out, Buffer.from(webp, 'base64'))
    console.log(`affiche ${layout.name.padEnd(7)} ${out.slice(root.length + 1)} (${Math.round(Buffer.byteLength(webp, 'base64') / 1024)} Ko)`)
    await page.close()
  }

  const rules = (spots, indent) =>
    spots.map(({ key, x, y }) => `${indent}.hotspot[data-object='${key}'] {\n${indent}  --x: ${x};\n${indent}  --y: ${y};\n${indent}}`).join('\n\n')
  const [wide, narrow] = anchors
  const css = `/* Écrit par \`npm run affiches\` (scripts/desk-posters.mjs) : ne pas modifier à la main.
   Position de chaque étiquette sur l’affiche, en pixels de l’affiche, comptés depuis son centre. */

${rules(wide.spots, '')}

@media (max-width: 899px), (max-aspect-ratio: 1/1) {
${rules(narrow.spots, '  ')}
}
`
  await writeFile(join(root, 'src/styles/desk-anchors.css'), css)
  console.log('positions  src/styles/desk-anchors.css')
} finally {
  await browser.close()
  server.kill()
}

async function waitForServer() {
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      if ((await fetch(base)).ok) return
    } catch {
      // pas encore prêt
    }
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  throw new Error('vite preview ne répond pas')
}
