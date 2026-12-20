import { describe, expect, it } from 'vitest'
import { fxEffect } from '../../src/lib/fxEffect'
import type { FxRates } from '../../src/lib/fx'
import type { Position } from '../../src/lib/types'

const rates = (date: string, USD: number, EUR: number): FxRates => ({ date, rates: { USD, EUR }, fetchedAt: 0 })
const pos = (symbol: string, currency: string, bought_at: string | null): Position =>
  ({ id: symbol, symbol, quantity: 10, buy_price: 100, currency, bought_at })

describe('effet du franc suisse', () => {
  it('franc qui se renforce : perte de change sur un achat en dollars', () => {
    // À l'achat 1 CHF = 1.10 USD, aujourd'hui 1 CHF = 1.25 USD : 1000 USD valent moins de CHF.
    const r = fxEffect([pos('NASDAQ:AAPL', 'USD', '2024-01-02')], rates('2026-12-18', 1.25, 1.05), { '2024-01-02': rates('2024-01-02', 1.1, 1) })
    expect(r.lines[0].chfAtPurchase).toBeCloseTo(909.09, 1)
    expect(r.lines[0].chfToday).toBeCloseTo(800, 1)
    expect(r.total).toBeCloseTo(-109.09, 1)
    expect(r.pct).toBeCloseTo(-12, 0)
  })
  it('ignore le CHF et compte les dates manquantes', () => {
    const r = fxEffect([pos('SIX:NESN', 'CHF', null), pos('XETR:SAP', 'EUR', null)], rates('2026-12-18', 1.25, 1.05), {})
    expect(r.lines).toHaveLength(0)
    expect(r.missingDates).toBe(1)
  })
  it('euro qui se renforce : gain de change', () => {
    const r = fxEffect([pos('XETR:SAP', 'EUR', '2025-03-03')], rates('2026-12-18', 1.25, 0.95), { '2025-03-03': rates('2025-03-03', 1.1, 1.05) })
    expect(r.total).toBeGreaterThan(0)
  })
})
