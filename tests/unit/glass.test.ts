import { describe, expect, it } from 'vitest'
import { cssVariables, DEFAULT_PRESET, matchPreset, PRESETS, PRESET_ORDER, RANGES, sanitize, SETTING_KEYS } from '../../src/glass/settings'
import { springEasing, springSamples } from '../../src/glass/spring'
import { isMarketOpen, MARKET_HOURS } from '../../src/lib/markets'
import { toChf, type FxRates } from '../../src/lib/fx'
import { allocation, portfolioChf } from '../../src/lib/allocation'
import type { Position, Quote } from '../../src/lib/types'

describe('réglages du verre', () => {
  it('Dynamic Island est le préréglage par défaut', () => {
    expect(DEFAULT_PRESET).toBe('dynamicIsland')
    expect(matchPreset(sanitize(null))).toBe('dynamicIsland')
  })
  it('les 5 préréglages respectent les plages et sont distincts', () => {
    expect(PRESET_ORDER).toHaveLength(5)
    for (const id of PRESET_ORDER) for (const k of SETTING_KEYS) {
      expect(PRESETS[id][k], `${id}.${k}`).toBeGreaterThanOrEqual(RANGES[k].min)
      expect(PRESETS[id][k], `${id}.${k}`).toBeLessThanOrEqual(RANGES[k].max)
    }
    expect(new Set(PRESET_ORDER.map((id) => JSON.stringify(PRESETS[id]))).size).toBe(5)
  })
  it('un stockage abîmé est corrigé', () => {
    const s = sanitize({ blur: 999, transparency: -5, radius: Number.NaN } as never)
    expect(s.blur).toBe(60)
    expect(s.transparency).toBe(0)
    expect(s.radius).toBe(PRESETS.dynamicIsland.radius)
  })
  it('un réglage modifié n’est plus un préréglage', () => {
    expect(matchPreset({ ...PRESETS.crystal, blur: 15 })).toBeNull()
    expect(matchPreset({ ...PRESETS.crystal })).toBe('crystal')
  })
  it('plus de transparence = verre plus clair', () => {
    const a = Number(cssVariables({ ...PRESETS.apple, transparency: 20 }, 'light')['--g-alpha'])
    const b = Number(cssVariables({ ...PRESETS.apple, transparency: 90 }, 'light')['--g-alpha'])
    expect(b).toBeLessThan(a)
  })
  it('produit des variables CSS valides', () => {
    const v = cssVariables(PRESETS.dynamicIsland, 'dark')
    expect(v['--g-blur']).toBe('34px')
    expect(v['--radius']).toBe('26px')
    expect(v['--g-sat']).toBe('185%')
    expect(Number(v['--motion'])).toBeCloseTo(0.8)
  })
})

describe('ressort', () => {
  it('part de 0, dépasse légèrement 1, et finit exactement à 1', () => {
    const { values, duration } = springSamples({ stiffness: 170, damping: 19 })
    expect(values[0]).toBeCloseTo(0, 2)
    expect(Math.max(...values)).toBeGreaterThan(1)
    expect(values.at(-1)).toBe(1)
    expect(duration).toBeGreaterThan(200)
    expect(duration).toBeLessThan(2000)
  })
  it('produit une courbe CSS linear()', () => {
    expect(springEasing().easing).toMatch(/^linear\(0, .*1\)$/)
  })
})

describe('heures des marchés', () => {
  const six = MARKET_HOURS.find((m) => m.id === 'six')!
  const nyse = MARKET_HOURS.find((m) => m.id === 'nyse')!
  it('SIX ouverte un mardi à 10 h, fermée à 18 h et le samedi', () => {
    expect(isMarketOpen(six, new Date('2026-12-15T09:00:00Z'))).toBe(true) // 10:00 à Zurich
    expect(isMarketOpen(six, new Date('2026-12-15T17:00:00Z'))).toBe(false) // 18:00
    expect(isMarketOpen(six, new Date('2026-12-19T10:00:00Z'))).toBe(false) // samedi
  })
  it('NYSE suit l’heure de New York', () => {
    expect(isMarketOpen(nyse, new Date('2026-12-15T15:00:00Z'))).toBe(true) // 10:00 à New York
    expect(isMarketOpen(nyse, new Date('2026-12-15T14:00:00Z'))).toBe(false) // 09:00
  })
})

describe('conversion en CHF et répartition', () => {
  const fx: FxRates = { date: '2026-12-18', rates: { EUR: 1.05, USD: 1.25, GBP: 0.9 }, fetchedAt: 0 }
  const pos = (symbol: string, quantity: number, buy_price: number, currency: string): Position => ({ id: symbol, symbol, quantity, buy_price, currency, bought_at: null })
  const q = (symbol: string, price: number, changePct = 0): Quote => ({ symbol, price, changePct, prevClose: null, time: 0 })

  it('convertit les devises (et les pence britanniques)', () => {
    expect(toChf(100, 'CHF', null)).toBe(100)
    expect(toChf(125, 'USD', fx)).toBeCloseTo(100)
    expect(toChf(9000, 'GBX', fx)).toBeCloseTo(100)
    expect(toChf(100, 'USD', null)).toBeNull()
    expect(toChf(100, 'JPY', fx)).toBeNull()
  })
  it('valeur au prix d’achat sans cours, au cours du marché sinon', () => {
    const positions = [pos('SIX:NESN', 10, 80, 'CHF'), pos('NASDAQ:AAPL', 1, 125, 'USD')]
    expect(portfolioChf(positions, {}, fx)).toMatchObject({ value: 900, cost: 900, live: false, complete: true })
    const live = portfolioChf(positions, { 'SIX:NESN': q('SIX:NESN', 90, 12.5), 'NASDAQ:AAPL': q('NASDAQ:AAPL', 125) }, fx)
    expect(live.value).toBeCloseTo(1000)
    expect(live.dayChange).toBeCloseTo(100) // 900 → hier 800, +100
    expect(live.live).toBe(true)
  })
  it('répartition triée, regroupe le reste dans « Autres »', () => {
    const positions = ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((s, i) => pos(`X:${s}`, 1, 100 - i * 10, 'CHF'))
    const { slices, total } = allocation(positions, {}, fx, 5)
    expect(slices).toHaveLength(6)
    expect(slices[0].symbol).toBe('X:A')
    expect(slices.at(-1)!.symbol).toBe('')
    expect(slices.reduce((a, s) => a + s.share, 0)).toBeCloseTo(1)
    expect(total).toBe(100 + 90 + 80 + 70 + 60 + 50 + 40)
  })
})
