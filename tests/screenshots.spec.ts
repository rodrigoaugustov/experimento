import { mkdirSync } from 'node:fs'
import { test } from '@playwright/test'

// Gera capturas de tela em screenshots/ para análise visual: npm run test:shots
const routes = ['/', '/infra', '/design-system', '/apresentacao']

test.describe('@shots capturas', () => {
  for (const route of routes) {
    test(`captura ${route}`, async ({ page }, info) => {
      mkdirSync('screenshots', { recursive: true })
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      await page.screenshot({ path: `screenshots/${info.project.name}${route === '/' ? '-home' : route.replace('/', '-')}.png`, fullPage: true })
    })
  }
})
