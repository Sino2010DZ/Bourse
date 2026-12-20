import { expect, test } from '@playwright/test'
import { setup } from './helpers'

const FX = { date: '2026-12-18', rates: { EUR: 1.05, USD: 1.25, GBP: 0.9 } }

test('horloge mondiale : 7 bourses, état ouvert / fermé et compte à rebours', async ({ page }) => {
  await setup(page)
  await page.clock.setFixedTime(new Date('2026-12-15T15:00:00Z')) // mardi, Europe et New York ouverts
  await page.goto('/markets')
  const clock = page.locator('.world-clock')
  await expect(clock.locator('.clock-legend li')).toHaveCount(7)
  await expect(clock).toContainText('4 bourses ouvertes')
  await expect(clock.locator('.clock-legend li.open')).toHaveCount(4)
  await expect(clock.locator('.clock-legend li', { hasText: 'Zurich' })).toContainText('ferme dans 1 h 30')
  await expect(clock.locator('.clock-arc.open')).toHaveCount(4)
})

test('radiographie et effet du franc (cours BCE historiques)', async ({ page }) => {
  await setup(page, { premium: true })
  await page.route('**/api.frankfurter.dev/v1/latest**', (r) => r.fulfill({ json: FX }))
  await page.route('**/api.frankfurter.dev/v1/2024-01-02**', (r) => r.fulfill({ json: { date: '2024-01-02', rates: { USD: 1.1, EUR: 1 } } }))
  await page.addInitScript(() => localStorage.setItem('tg.guest.positions', JSON.stringify([
    { id: 'a', symbol: 'SIX:NESN', quantity: 10, buy_price: 100, currency: 'CHF', bought_at: null },
    { id: 'b', symbol: 'NASDAQ:AAPL', quantity: 10, buy_price: 100, currency: 'USD', bought_at: '2024-01-02' },
  ])))
  await page.goto('/portfolio')
  const xr = page.locator('.xray')
  await expect(xr.locator('.xray-score')).toHaveText(/\d+/)
  await expect(xr).toContainText('Votre portefeuille compte 2 ligne(s).')
  // 1000 USD : 909,09 CHF à l'achat (1,10), 800 CHF aujourd'hui (1,25) → −109,09 CHF
  await expect(page.getByTestId('fx-total')).toContainText('109.09')
  await expect(page.locator('.fx-impact')).toContainText('Le franc vous a fait perdre')
})

test('journal de thèse et pare-feu émotionnel', async ({ page, isMobile }) => {
  await setup(page, { premium: true })
  await page.addInitScript(() => localStorage.setItem('tg.guest.watchlist', JSON.stringify(['SIX:NESN'])))
  await page.goto('/s/SIX%3ANESN')
  await page.getByLabel('Pourquoi cette valeur ?').fill('Dividende solide, je garde 10 ans.')
  await page.getByLabel('Objectif de cours').fill('110')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('button', { name: 'Enregistré' })).toBeVisible()

  // Retirer de la watchlist : la thèse est relue, la confirmation attend 3 secondes.
  await page.getByRole('button', { name: 'Dans la watchlist' }).click()
  const dialog = page.getByRole('alertdialog')
  await expect(dialog).toContainText('Dividende solide, je garde 10 ans.')
  await expect(dialog).toContainText('110.00 CHF')
  await expect(dialog.getByRole('button', { name: /Respirez/ })).toBeDisabled()
  await expect(dialog.getByRole('button', { name: 'Garder' })).toBeFocused()
  await dialog.getByRole('button', { name: 'Garder' }).click()
  await expect(page.getByRole('button', { name: 'Dans la watchlist' })).toBeVisible()

  await page.getByRole('button', { name: 'Dans la watchlist' }).click()
  await expect(dialog.getByRole('button', { name: 'Retirer quand même' })).toBeEnabled({ timeout: 5000 })
  await dialog.getByRole('button', { name: 'Retirer quand même' }).click()
  await expect(page.getByRole('button', { name: 'Ajouter à la watchlist' })).toBeVisible()

  // La note survit au rechargement
  await page.reload()
  await expect(page.getByLabel('Pourquoi cette valeur ?')).toHaveValue('Dividende solide, je garde 10 ans.')
  test.info().annotations.push({ type: 'mobile', description: String(isMobile) })
})

test('pare-feu : vendre une position impose un temps de réflexion, même sans thèse', async ({ page }) => {
  await setup(page, { premium: true })
  await page.addInitScript(() => localStorage.setItem('tg.guest.positions', JSON.stringify([
    { id: 'a', symbol: 'SIX:NESN', quantity: 10, buy_price: 80, currency: 'CHF', bought_at: null }])))
  await page.goto('/portfolio')
  await page.locator('.table').getByRole('button', { name: 'Supprimer' }).click()
  const dialog = page.getByRole('alertdialog')
  await expect(dialog).toContainText('Est-ce que la raison de mon achat a vraiment changé ?')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.locator('.table tbody tr')).toHaveCount(1)
})

test('revues du journal sur l’accueil', async ({ page }) => {
  await setup(page)
  await page.clock.setFixedTime(new Date('2026-12-15T10:00:00Z'))
  await page.addInitScript(() => localStorage.setItem('tg.guest.notes', JSON.stringify({
    'SIX:NESN': { symbol: 'SIX:NESN', thesis: 'Revoir après les résultats', target: null, review_at: '2026-12-10', updated_at: '2026-06-01T00:00:00Z' },
    'NASDAQ:AAPL': { symbol: 'NASDAQ:AAPL', thesis: 'Lointain', target: null, review_at: '2027-06-01', updated_at: '2026-06-01T00:00:00Z' },
  })))
  await page.goto('/')
  const card = page.locator('section', { has: page.getByRole('heading', { name: 'Revues à faire' }) })
  await expect(card.locator('li')).toHaveCount(1)
  await expect(card).toContainText('En retard')
})

test('briefing vocal : lit un résumé dans la langue choisie', async ({ page }) => {
  await setup(page)
  await page.addInitScript(() => {
    const spoken: { text: string; lang: string }[] = []
    ;(window as unknown as { __spoken: typeof spoken }).__spoken = spoken
    const fake = {
      speak: (u: SpeechSynthesisUtterance) => { spoken.push({ text: u.text, lang: u.lang }); setTimeout(() => u.onend?.(new Event('end') as SpeechSynthesisEvent), 50) },
      cancel: () => {}, getVoices: () => [], speaking: false, pending: false, paused: false,
    }
    Object.defineProperty(window, 'speechSynthesis', { value: fake, configurable: true })
    localStorage.setItem('tg.guest.watchlist', JSON.stringify(['SIX:NESN', 'NASDAQ:AAPL']))
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Écouter le briefing' }).click()
  const spoken = await page.evaluate(() => (window as unknown as { __spoken: { text: string; lang: string }[] }).__spoken)
  expect(spoken).toHaveLength(1)
  expect(spoken[0].lang).toBe('fr-CH')
  expect(spoken[0].text).toContain('Vous suivez 2 valeurs.')
  expect(spoken[0].text).toContain('pas un conseil en investissement')
})

test('projection d’épargne : trois scénarios recalculés en direct', async ({ page }) => {
  await setup(page, { premium: true })
  await page.addInitScript(() => localStorage.setItem('tg.guest.positions', JSON.stringify([
    { id: 'a', symbol: 'SIX:NESN', quantity: 10, buy_price: 100, currency: 'CHF', bought_at: null }])))
  await page.goto('/portfolio')
  const card = page.locator('.projection')
  await card.getByLabel('Capital de départ (CHF)').fill('10000')
  await card.getByLabel('Épargne mensuelle (CHF)').fill('0')
  await card.getByLabel('Durée').fill('10')
  await card.getByLabel('Médian').fill('5')
  // 10 000 × 1,05^10 = 16 288,95
  await expect(page.getByTestId('proj-1')).toContainText('16')
  await expect(page.getByTestId('proj-1')).toContainText('288.95')
  await card.getByRole('button', { name: 'Partir de mon portefeuille' }).click()
  // Cours fictif des tests : Nestlé à 90 → 10 × 90 = 900 CHF
  await expect(card.getByLabel('Capital de départ (CHF)')).toHaveValue('900')
})
