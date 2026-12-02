import { defineConfig, devices } from '@playwright/test'

// Sem E2E_BASE_URL, sobe o build local (vite preview). Com E2E_BASE_URL, testa a aplicação publicada.
const remote = process.env.E2E_BASE_URL
const port = 4173

export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results',
  reporter: [['list']],
  timeout: 30_000,
  expect: { timeout: 10_000 },
  retries: remote ? 1 : 0,
  use: { baseURL: remote ?? `http://localhost:${port}`, trace: 'retain-on-failure' },
  projects: [
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
  ],
  webServer: remote
    ? undefined
    : { command: `npm run build && npx vite preview --port ${port} --strictPort`, url: `http://localhost:${port}`, reuseExistingServer: false, timeout: 180_000 },
})
