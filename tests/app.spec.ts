import { expect, test, type Page } from '@playwright/test'

// Erros de console que não indicam falha da aplicação.
const IGNORED = [/favicon/i, /Download the React DevTools/i]

function watchConsole(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && !IGNORED.some((r) => r.test(m.text()))) errors.push(m.text())
  })
  return errors
}

test.describe('@smoke aplicação', () => {
  test('carrega, navega e não gera erros de console', async ({ page, isMobile }) => {
    const errors = watchConsole(page)
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    const nav = page.getByRole('navigation', { name: isMobile ? 'Navegação inferior' : 'Navegação principal' })
    await nav.getByRole('link', { name: 'Design' }).click()
    await expect(page).toHaveURL(/\/design-system$/)
    await expect(page.getByRole('heading', { name: 'Design system' })).toBeVisible()
    await nav.getByRole('link', { name: 'Infra' }).click()
    await expect(page).toHaveURL(/\/infra$/)

    expect(errors).toEqual([])
  })

  test('layout responsivo (barra inferior no celular, sidebar no desktop)', async ({ page, isMobile }) => {
    await page.goto('/')
    await expect(page.getByRole('navigation', { name: 'Navegação inferior' })).toBeVisible({ visible: isMobile })
    await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible({ visible: !isMobile })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
    expect(overflow, 'sem rolagem horizontal').toBe(false)
  })

  test('rota SPA direta e página inexistente', async ({ page }) => {
    await page.goto('/design-system')
    await expect(page.getByRole('heading', { name: 'Design system' })).toBeVisible()
    await page.goto('/rota-que-nao-existe')
    await expect(page.getByText('Página não encontrada')).toBeVisible()
  })

  test('apresentação com QR Code local e link copiável', async ({ page, baseURL }) => {
    await page.goto('/apresentacao')
    await expect(page.getByRole('img', { name: /QR Code/ })).toBeVisible()
    await expect(page.getByTestId('public-url')).toHaveText(new URL(baseURL!).origin)
    await expect(page.getByRole('button', { name: 'Copiar link' })).toBeVisible()
    await expect(page.getByRole('link', { name: /Acessar o MVP/ })).toBeVisible()
  })
})

test.describe('@smoke Supabase', () => {
  test('conecta, faz CRUD, persiste após recarregar e isola usuários', async ({ page, browser, baseURL }) => {
    const errors = watchConsole(page)
    await page.goto('/infra')
    if (process.env.E2E_ALLOW_DEMO !== 'true') await expect(page.getByText('Supabase conectado')).toBeVisible()

    const title = `Nota E2E ${Date.now()}`
    await page.getByLabel('Título da nota').fill(title)
    await page.getByRole('button', { name: 'Adicionar' }).click()
    const item = page.getByRole('listitem').filter({ hasText: title })
    await expect(item).toBeVisible()

    // atualização
    await item.getByRole('checkbox').click()
    await expect(item.getByRole('checkbox')).toBeChecked()

    // persistência
    await page.reload()
    await expect(page.getByRole('listitem').filter({ hasText: title })).toBeVisible()
    await expect(page.getByRole('listitem').filter({ hasText: title }).getByRole('checkbox')).toBeChecked()

    // isolamento: outro visitante não enxerga a nota
    const other = await browser.newContext({ ...(page.context() as unknown as { _options?: object })._options, baseURL })
    const otherPage = await other.newPage()
    await otherPage.goto('/infra')
    await expect(otherPage.getByRole('heading', { name: 'Teste de infraestrutura' })).toBeVisible()
    await otherPage.waitForTimeout(1500)
    await expect(otherPage.getByText(title)).toHaveCount(0)
    await other.close()

    // exclusão
    await page.getByRole('button', { name: `Excluir ${title}` }).click()
    await page.getByRole('button', { name: 'Excluir', exact: true }).click()
    await expect(page.getByText(title)).toHaveCount(0)

    expect(errors).toEqual([])
  })
})
