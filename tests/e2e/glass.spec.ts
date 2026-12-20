import { expect, test } from '@playwright/test'
import { setup } from './helpers'



test('Apparence : Dynamic Island par défaut, préréglages et curseurs instantanés et enregistrés', async ({ page }) => {
  await setup(page)
  await page.goto('/settings')
  await expect(page.getByRole('button', { name: /Dynamic Island/ })).toHaveAttribute('aria-pressed', 'true')
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--g-blur').trim())).toBe('34px')

  await page.getByRole('button', { name: /Frosted Glass/ }).click()
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--g-blur').trim())).toBe('48px')
  await expect(page.getByRole('button', { name: /Frosted Glass/ })).toHaveAttribute('aria-pressed', 'true')

  await page.getByLabel('Rayon des angles').fill('12')
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--radius').trim())).toBe('12px')
  await expect(page.getByText('Personnalisé')).toBeVisible()

  await page.reload()
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--radius').trim())).toBe('12px')
  await page.getByRole('button', { name: 'Rétablir Dynamic Island' }).click()
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--radius').trim())).toBe('26px')
})

test('Midnight Glass impose le texte clair, même en mode clair', async ({ page }) => {
  await setup(page)
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/settings')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: /Midnight Glass/ }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('animations à 0 : plus aucun mouvement', async ({ page }) => {
  await setup(page)
  await page.goto('/settings')
  await page.getByLabel('Animations').fill('0')
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off')
})

test('fond d’écran personnel', async ({ page }) => {
  await setup(page)
  await page.goto('/settings')
  // Petite image PNG de 2×2 pixels
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAEElEQVR4nGM4UWEDRwzEcQBykhfBWhDcSAAAAABJRU5ErkJggg==', 'base64')
  await page.locator('input[type=file][accept="image/*"]').setInputFiles({ name: 'bureau.png', mimeType: 'image/png', buffer: png })
  await expect(page.locator('.wallpaper img')).toHaveAttribute('src', /^data:image\/jpeg/)
  await page.reload()
  await expect(page.locator('.wallpaper')).toHaveAttribute('data-wp', 'custom')
  await page.getByRole('button', { name: 'Retirer mon image' }).click()
  await expect(page.locator('.wallpaper')).toHaveAttribute('data-wp', 'aurora')
})

test('navigation : chaque page s’ouvre et la capsule suit la sélection', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'barre latérale : ordinateur')
  await setup(page)
  await page.goto('/')
  for (const [name, heading] of [['Marchés', 'Marchés'], ['Actualités', 'Actualités'], ['Calendrier économique', 'Calendrier économique'], ['Liste de suivi', 'Liste de suivi'], ['Paramètres', 'Paramètres']]) {
    await page.locator('.sidebar').getByRole('link', { name }).click()
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
    await expect(page.locator('.sidebar').getByRole('link', { name })).toHaveAttribute('aria-current', 'page')
  }
  const capsule = page.locator('.sidebar .capsule')
  const link = page.locator('.sidebar').getByRole('link', { name: 'Paramètres' })
  await expect.poll(async () => Math.abs((await capsule.boundingBox())!.y - (await link.boundingBox())!.y)).toBeLessThan(2)
})

test('barre latérale rétractable, état mémorisé', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'barre latérale : ordinateur')
  await setup(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Réduire la barre latérale' }).click()
  await expect(page.locator('.app')).toHaveAttribute('data-sidebar', 'collapsed')
  await expect.poll(async () => (await page.locator('.sidebar').boundingBox())!.width).toBeLessThan(100)
  await page.reload()
  await expect(page.locator('.app')).toHaveAttribute('data-sidebar', 'collapsed')
  await page.getByRole('button', { name: 'Agrandir la barre latérale' }).click()
  await expect(page.locator('.app')).toHaveAttribute('data-sidebar', 'expanded')
})

test('recherche universelle avec ⌘K', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'raccourci clavier : ordinateur')
  await setup(page)
  await page.goto('/')
  await expect(page.locator('.topbar-search input')).toBeVisible()
  await page.keyboard.press('Control+K')
  await expect(page.locator('.topbar-search input')).toBeFocused()
  await page.keyboard.type('nestle')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/s\/SIX%3ANESN/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Nestlé')
  // « Graphiques » rouvre la dernière valeur consultée
  await page.goto('/charts')
  await expect(page).toHaveURL(/\/s\/SIX%3ANESN/)
})

test('menu contextuel en verre sur la liste de suivi', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'clic droit : ordinateur')
  await setup(page)
  await page.addInitScript(() => localStorage.setItem('tg.guest.watchlist', JSON.stringify(['SIX:NESN', 'NASDAQ:AAPL'])))
  await page.goto('/watchlist')
  await page.locator('.wl-row').first().click({ button: 'right' })
  const menu = page.getByRole('menu')
  await expect(menu).toBeVisible()
  await menu.getByRole('menuitem', { name: 'Retirer de la liste' }).click()
  await expect(page.locator('.wl-row')).toHaveCount(1)
  await page.locator('.wl-row').first().click({ button: 'right' })
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
})

test('iPhone : onglets et feuille « Plus »', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'iPhone uniquement')
  await setup(page)
  await page.goto('/')
  const tabbar = page.locator('.tabbar')
  await expect(tabbar.getByRole('link', { name: 'Accueil' })).toHaveAttribute('aria-current', 'page')
  await tabbar.getByRole('button', { name: 'Plus' }).click()
  const sheet = page.getByRole('dialog', { name: 'Plus' })
  await expect(sheet).toBeVisible()
  await sheet.getByRole('link', { name: 'Calendrier' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Calendrier économique' })).toBeVisible()
  await expect(sheet).toBeHidden()
  await page.getByRole('button', { name: 'Rechercher' }).click()
  await page.getByRole('dialog', { name: 'Rechercher' }).getByRole('combobox').fill('apple')
  await page.getByRole('option').first().click()
  await expect(page).toHaveURL(/\/s\/NASDAQ%3AAAPL/)
})

test('accueil : portefeuille en CHF et répartition', async ({ page }) => {
  await setup(page)
  await page.route('**/api.frankfurter.dev/**', (r) => r.fulfill({ json: { date: '2026-12-18', rates: { EUR: 1.05, USD: 1.25, GBP: 0.9 } } }))
  await page.addInitScript(() => localStorage.setItem('tg.guest.positions', JSON.stringify([
    { id: 'a', symbol: 'SIX:NESN', quantity: 10, buy_price: 80, currency: 'CHF', bought_at: null },
    { id: 'b', symbol: 'NASDAQ:AAPL', quantity: 1, buy_price: 125, currency: 'USD', bought_at: null },
  ])))
  await page.goto('/')
  // Cours fictifs du test : Nestlé 90 (+1,25 %), Apple 150 → 900 + 120 = 1020 CHF
  await expect(page.locator('.portfolio-hero .price.huge')).toContainText('1 020', { timeout: 10_000 })
  await expect(page.locator('.legend li')).toHaveCount(2)
})

test('accessibilité : « Réduire la transparence » rend le verre opaque', async ({ page }) => {
  await setup(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] })
  await page.goto('/')
  const filter = await page.locator('.sidebar, .topbar').first().evaluate((el) => getComputedStyle(el).backdropFilter)
  expect(filter).toBe('none')
})

test('mode application Mac : fond transparent, sans fond d’écran simulé', async ({ page }) => {
  await setup(page)
  await page.goto('/?shell=mac')
  await expect(page.locator('html')).toHaveAttribute('data-shell', 'mac')
  await expect(page.locator('.wallpaper')).toHaveCount(0)
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgba(0, 0, 0, 0)')
  // Le mode est conservé pendant la navigation
  await page.goto('/settings')
  await expect(page.locator('html')).toHaveAttribute('data-shell', 'mac')
  await expect(page.getByText('votre vrai fond d’écran est visible')).toBeVisible()
})

test('page valeur : choix Bougies / Courbe mémorisé', async ({ page }) => {
  await setup(page)
  await page.goto('/s/SIX%3ANESN')
  await expect(page.getByRole('radio', { name: 'Bougies' })).toHaveAttribute('aria-checked', 'true')
  await page.getByRole('radio', { name: 'Courbe' }).click()
  const cfg = JSON.parse((await page.locator('.chart script').textContent())!)
  expect(cfg).toMatchObject({ chartType: 'area', isTransparent: true, symbols: [['Nestlé', 'SIX:NESN|12M']] })
  await page.reload()
  await expect(page.getByRole('radio', { name: 'Courbe' })).toHaveAttribute('aria-checked', 'true')
})

test('clavier : les flèches changent la période du graphique', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'clavier : ordinateur')
  await setup(page)
  await page.goto('/s/SIX%3ANESN')
  await page.getByRole('tab', { name: '1A' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: '5A' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('tab', { name: '5A' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: '1J' })).toHaveAttribute('aria-selected', 'true')
})
