import { describe, expect, it } from 'vitest'
import { xray } from '../../src/lib/diversification'
import type { FxRates } from '../../src/lib/fx'
import type { Position } from '../../src/lib/types'

const fx: FxRates = { date: '2026-12-18', rates: { EUR: 1, USD: 1, GBP: 1 }, fetchedAt: 0 }
const pos = (symbol: string, value: number, currency = 'CHF'): Position => ({ id: symbol, symbol, quantity: 1, buy_price: value, currency, bought_at: null })

describe('radiographie du portefeuille', () => {
  it('une seule ligne : très concentré, avec les bons constats', () => {
    const x = xray([pos('SIX:NESN', 1000)], {}, fx)!
    expect(x.band).toBe('concentrated')
    expect(x.score).toBeLessThan(10)
    expect(x.findings.map((f) => f.kind)).toEqual(['concentration', 'region', 'few'])
    expect(x.findings[0]).toMatchObject({ pct: 100, name: 'SIX:NESN' })
  })
  it('portefeuille large et réparti : diversifié', () => {
    const symbols = ['SIX:NESN', 'SIX:NOVN', 'SIX:UBSG', 'SIX:ZURN', 'NASDAQ:AAPL', 'NASDAQ:MSFT', 'NYSE:JPM', 'NYSE:KO', 'XETR:SAP', 'XETR:SIE', 'EURONEXT:MC', 'EURONEXT:ASML']
    const positions = symbols.map((s) => pos(s, 100, s.startsWith('SIX') ? 'CHF' : s.startsWith('N') ? 'USD' : 'EUR'))
    const x = xray(positions, {}, fx)!
    expect(x.band).toBe('diversified')
    expect(x.score).toBeGreaterThanOrEqual(70)
    expect(x.effectiveN).toBeCloseTo(12)
    // 8 lignes sur 12 hors CHF : seul constat, l'exposition aux devises
    expect(x.findings.map((f) => f.kind)).toEqual(['currency'])
  })
  it('signale l’exposition aux devises et aux cryptos', () => {
    const x = xray([pos('NASDAQ:AAPL', 400, 'USD'), pos('BINANCE:BTCUSDT', 300, 'USD'), pos('SIX:NESN', 300)], {}, fx)!
    const kinds = x.findings.map((f) => f.kind)
    expect(kinds).toContain('crypto')
    expect(kinds).toContain('currency')
    expect(x.currencies[0]).toMatchObject({ key: 'USD', weight: 0.7 })
  })
  it('sans positions : rien', () => {
    expect(xray([], {}, fx)).toBeNull()
  })
})

describe('radiographie : équilibre', () => {
  it('portefeuille suisse bien réparti : aucun constat', () => {
    const symbols = ['SIX:NESN', 'SIX:NOVN', 'SIX:UBSG', 'SIX:ZURN', 'SIX:ABBN', 'NASDAQ:AAPL', 'NASDAQ:MSFT', 'XETR:SAP']
    const x = xray(symbols.map((s, i) => pos(s, 100, i < 5 ? 'CHF' : i < 7 ? 'USD' : 'EUR')), {}, fx)!
    expect(x.findings).toEqual([{ kind: 'balanced' }])
  })
})
