import { defineConfig, devices } from '@playwright/test'

const url = 'http://127.0.0.1:4173'

/** Tests d'accessibilité sur le site pré-généré : `npm run build` doit être passé avant. */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: url,
    // Sans fondus ni déplacements : le contraste se mesure sur le rendu final.
    reducedMotion: 'reduce',
  },
  projects: [
    { name: 'bureau', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url,
    reuseExistingServer: false,
  },
})
