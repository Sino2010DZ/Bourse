import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { setup } from './helpers'

test('modifier une position', async ({ page }) => {
  await setup(page, { premium: true })
  await page.addInitScript(() => localStorage.setItem('tg.guest.positions', JSON.stringify([
    { id: 'a', symbol: 'SIX:NESN', quantity: 10, buy_price: 80, currency: 'CHF', bought_at: null }])))
  await page.goto('/portfolio')
  await page.getByRole('button', { name: 'Modifier la position NESN' }).click()
  const row = page.locator('tr.editing')
  await row.getByLabel('Quantité').fill('12')
  await row.getByLabel('Prix d’achat').fill('75')
  await row.getByLabel('Date d’achat').fill('2024-03-04')
  await row.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.locator('tr.editing')).toHaveCount(0)
  // 12 × 90 (cours fictif) = 1080, investi 12 × 75 = 900
  await expect(page.getByTestId('total-CHF')).toContainText('1 080')
  await expect(page.locator('.table')).toContainText('le 04.03.2024')
  await page.reload()
  await expect(page.locator('.table tbody')).toContainText('12')
})

test('sauvegarde : export, puis restauration sur un appareil vide', async ({ page, browser }) => {
  await setup(page, { premium: true })
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    localStorage.setItem('tg.guest.watchlist', JSON.stringify(['SIX:NESN', 'NASDAQ:AAPL']))
    localStorage.setItem('tg.guest.positions', JSON.stringify([{ id: 'a', symbol: 'SIX:NESN', quantity: 10, buy_price: 80, currency: 'CHF', bought_at: '2024-03-04' }]))
    localStorage.setItem('tg.guest.notes', JSON.stringify({ 'SIX:NESN': { symbol: 'SIX:NESN', thesis: 'Dividende', target: 100, review_at: null, updated_at: 'x' } }))
  })
  await page.goto('/settings')
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Télécharger une sauvegarde' }).click()])
  expect(file.suggestedFilename()).toMatch(/^tradevantage-sauvegarde-\d{4}-\d{2}-\d{2}\.json$/)
  const path = await file.path()
  const json = JSON.parse(readFileSync(path, 'utf8'))
  expect(json).toMatchObject({ app: 'tradevantage', version: 1, watchlist: ['SIX:NESN', 'NASDAQ:AAPL'] })

  const [csv] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exporter le portefeuille (tableur)' }).click()])
  expect(readFileSync(await csv.path(), 'utf8')).toContain('SIX:NESN;Nestlé;10;80;CHF;2024-03-04;800;800')

  // Nouvel appareil, sans données : on restaure le fichier.
  const fresh = await browser.newPage()
  await setup(fresh, { premium: true })
  await fresh.goto('/settings')
  await fresh.locator('input[type=file][accept*=json]').setInputFiles(path)
  await expect(fresh.getByRole('status').filter({ hasText: 'Restauré' })).toContainText('2 valeur(s), 1 position(s), 0 alerte(s), 1 note(s)')
  // Restaurer deux fois n'ajoute pas de doublons
  await fresh.locator('input[type=file][accept*=json]').setInputFiles(path)
  await expect(fresh.getByRole('status').filter({ hasText: 'Restauré' })).toContainText('0 valeur(s), 0 position(s), 0 alerte(s), 0 note(s)')
  await fresh.close()
})

test('sauvegarde : un fichier invalide est refusé', async ({ page }) => {
  await setup(page)
  await page.goto('/settings')
  await page.locator('input[type=file][accept*=json]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"autre"}') })
  await expect(page.getByRole('status').filter({ hasText: 'pas une sauvegarde' })).toBeVisible()
})

test('comparer deux valeurs sur le même graphique', async ({ page }) => {
  await setup(page)
  await page.goto('/s/SIX%3ANESN')
  await page.getByRole('button', { name: 'Comparer' }).click()
  await page.locator('.compare-search').getByRole('combobox').fill('novartis')
  await page.getByRole('option').first().click()
  await expect(page).toHaveURL(/vs=SIX(%3A|:)NOVN/)
  await expect(page.getByText('Comparé à Novartis (en %)')).toBeVisible()
  const cfg = JSON.parse((await page.locator('.chart script').textContent())!)
  expect(cfg.compareSymbols).toEqual([{ symbol: 'SIX:NOVN', position: 'SameScale' }])
  await page.getByRole('button', { name: 'Retirer la comparaison' }).click()
  await expect(page).not.toHaveURL(/vs=/)
})

test('fluidité : les widgets hors écran ne se chargent qu’en approchant', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'mise en page ordinateur')
  await setup(page)
  await page.setViewportSize({ width: 1440, height: 700 })
  await page.goto('/')
  const news = page.locator('section', { has: page.getByRole('heading', { name: 'Actualités financières' }) }).locator('.tv-wrap')
  await expect(news.locator('script')).toHaveCount(0)
  await news.scrollIntoViewIfNeeded()
  await expect(news.locator('script')).toHaveCount(1)
})
