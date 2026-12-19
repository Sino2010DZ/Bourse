// Captures d'écran du site (avec les vrais widgets TradingView).
// Usage : node scripts/screenshots.mjs [dossier] [filtre]
import { chromium, devices } from '@playwright/test'

const base = process.env.BASE_URL ?? 'http://localhost:4173'
const out = process.argv[2] ?? 'docs/captures'
const only = process.argv[3]
const desktop = { viewport: { width: 1512, height: 945 }, deviceScaleFactor: 1 }
const shots = [
  { name: 'ordinateur-accueil-sombre', ctx: desktop, theme: 'dark', path: '/' },
  { name: 'ordinateur-accueil-clair', ctx: desktop, theme: 'light', path: '/' },
  { name: 'ordinateur-valeur-sombre', ctx: desktop, theme: 'dark', path: '/s/SIX%3ANESN' },
  { name: 'ordinateur-parametres-clair', ctx: desktop, theme: 'light', path: '/settings' },
  { name: 'ordinateur-marches-sombre', ctx: desktop, theme: 'dark', path: '/markets' },
  { name: 'iphone-accueil-sombre', ctx: devices['iPhone 13'], theme: 'dark', path: '/' },
  { name: 'iphone-valeur-clair', ctx: devices['iPhone 13'], theme: 'light', path: '/s/NASDAQ%3AAAPL' },
].filter((s) => !only || s.name.includes(only))

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
for (const s of shots) {
  const ctx = await browser.newContext({ ...s.ctx, locale: 'fr-CH' })
  const page = await ctx.newPage()
  await page.addInitScript((theme) => {
    localStorage.setItem('tg.theme', theme)
    localStorage.setItem('tg.consent', JSON.stringify({ ads: false, date: '2026-10-19', version: 1 }))
    localStorage.setItem('tg.guest.watchlist', JSON.stringify(['SIX:NESN', 'SIX:UBSG', 'NASDAQ:AAPL', 'XETR:SAP', 'BINANCE:BTCUSDT']))
    localStorage.setItem('tg.guest.positions', JSON.stringify([
      { id: 'a', symbol: 'SIX:NESN', quantity: 20, buy_price: 84.5, currency: 'CHF', bought_at: null },
      { id: 'b', symbol: 'NASDAQ:AAPL', quantity: 8, buy_price: 190, currency: 'USD', bought_at: null },
      { id: 'c', symbol: 'SIX:UBSG', quantity: 60, buy_price: 27.4, currency: 'CHF', bought_at: null },
      { id: 'd', symbol: 'XETR:SAP', quantity: 6, buy_price: 210, currency: 'EUR', bought_at: null },
    ]))
  }, s.theme)
  await page.goto(base + s.path)
  await page.mouse.move(700, 300)
  await page.waitForTimeout(10000)
  await page.screenshot({ path: `${out}/${s.name}.png` })
  await ctx.close()
}
await browser.close()
console.log(`Captures prêtes dans ${out}/`)
