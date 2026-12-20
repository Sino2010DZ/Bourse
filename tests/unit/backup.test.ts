import { describe, expect, it } from 'vitest'
import { makeBackup, parseBackup, positionsCsv } from '../../src/lib/backup'
import type { FxRates } from '../../src/lib/fx'

const data = {
  watchlist: ['SIX:NESN', 'NASDAQ:AAPL'],
  positions: [{ id: 'x', symbol: 'NASDAQ:AAPL', quantity: 2, buy_price: 150.5, currency: 'USD', bought_at: '2024-01-02' }],
  alerts: [
    { id: 'a', symbol: 'SIX:NESN', direction: 'above' as const, target: 95, active: true, triggered_at: null, triggered_price: null },
    { id: 'b', symbol: 'SIX:NESN', direction: 'below' as const, target: 70, active: false, triggered_at: '2026-01-01', triggered_price: 69 },
  ],
  notes: [{ symbol: 'SIX:NESN', thesis: 'Dividende; "solide"', target: 110, review_at: '2027-01-01', updated_at: 'x' }],
}

describe('sauvegarde', () => {
  it('aller-retour sans perte (alertes déjà déclenchées exclues)', () => {
    const b = makeBackup(data, new Date('2026-12-20T10:00:00Z'))
    const back = parseBackup(JSON.stringify(b))!
    expect(back.watchlist).toEqual(['SIX:NESN', 'NASDAQ:AAPL'])
    expect(back.positions).toEqual([{ symbol: 'NASDAQ:AAPL', quantity: 2, buy_price: 150.5, currency: 'USD', bought_at: '2024-01-02' }])
    expect(back.alerts).toEqual([{ symbol: 'SIX:NESN', direction: 'above', target: 95 }])
    expect(back.notes[0].thesis).toBe('Dividende; "solide"')
  })
  it('refuse un fichier qui n’est pas une sauvegarde', () => {
    expect(parseBackup('pas du json')).toBeNull()
    expect(parseBackup(JSON.stringify({ app: 'autre', version: 1 }))).toBeNull()
  })
  it('écarte les lignes invalides ou malveillantes', () => {
    const b = parseBackup(JSON.stringify({
      app: 'tradevantage', version: 1,
      watchlist: ['SIX:NESN', '<script>', 42, 'SIX:NESN'],
      positions: [{ symbol: 'SIX:NESN', quantity: -1, buy_price: 1, currency: 'CHF' }, { symbol: 'SIX:NESN', quantity: 1, buy_price: 1, currency: 'chf' }],
      alerts: [{ symbol: 'SIX:NESN', direction: 'sideways', target: 1 }],
      notes: [{ symbol: 'SIX:NESN', thesis: 'ok', review_at: 'demain' }],
    }))!
    expect(b.watchlist).toEqual(['SIX:NESN'])
    expect(b.positions).toHaveLength(0)
    expect(b.alerts).toHaveLength(0)
    expect(b.notes).toHaveLength(0)
  })
})

describe('export du portefeuille (CSV)', () => {
  it('format Excel suisse : point-virgule, virgule décimale, conversion CHF', () => {
    const fx: FxRates = { date: '2026-12-18', rates: { USD: 1.25 }, fetchedAt: 0 }
    const csv = positionsCsv(data.positions, fx, 'fr')
    expect(csv.startsWith('\ufeffSymbole;Nom;Quantité')).toBe(true)
    expect(csv).toContain('NASDAQ:AAPL;Apple;2;150,5;USD;2024-01-02;301;240,8\r\n')
  })
  it('protège les cellules contenant un séparateur', () => {
    const csv = positionsCsv([{ id: 'y', symbol: 'X:Y', quantity: 1, buy_price: 1, currency: 'CHF', bought_at: null }], null, 'en')
    expect(csv).toContain('X:Y;Y;1;1;CHF;;1;1')
  })
})
