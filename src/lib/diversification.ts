import { toChf, type FxRates } from './fx'
import { getSymbol, type Market } from './symbols'
import type { Position, Quote } from './types'

// Radiographie du portefeuille : un score de diversification (0–100) et des
// constats factuels. Indicateur pédagogique, jamais un conseil.

export type FindingKind = 'concentration' | 'region' | 'crypto' | 'currency' | 'few' | 'balanced'
export interface Finding { kind: FindingKind; pct?: number; name?: string; key?: string; count?: number }
export interface Share { key: string; weight: number }
export interface Xray {
  score: number
  band: 'concentrated' | 'moderate' | 'diversified'
  effectiveN: number
  regions: Share[]
  currencies: Share[]
  findings: Finding[]
  complete: boolean
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))
const effective = (weights: number[]) => {
  const hhi = weights.reduce((a, w) => a + w * w, 0)
  return hhi ? 1 / hhi : 0
}
const groupShares = (entries: [string, number][], total: number): Share[] => {
  const m = new Map<string, number>()
  for (const [k, v] of entries) m.set(k, (m.get(k) ?? 0) + v)
  return [...m.entries()].map(([key, v]) => ({ key, weight: v / total })).sort((a, b) => b.weight - a.weight)
}

export function xray(positions: Position[], quotes: Record<string, Quote>, fx: FxRates | null): Xray | null {
  const lines: { symbol: string; value: number; market: Market; currency: string }[] = []
  let complete = true
  for (const p of positions) {
    const price = quotes[p.symbol]?.price ?? p.buy_price
    const chf = toChf(p.quantity * price, p.currency, fx)
    if (chf === null || chf <= 0) { complete = false; continue }
    const info = getSymbol(p.symbol)
    const existing = lines.find((l) => l.symbol === p.symbol)
    if (existing) existing.value += chf
    else lines.push({ symbol: p.symbol, value: chf, market: info?.market ?? 'us', currency: p.currency === 'GBX' ? 'GBP' : p.currency })
  }
  const total = lines.reduce((a, l) => a + l.value, 0)
  if (!lines.length || !total) return null

  const weights = lines.map((l) => l.value / total)
  const effectiveN = effective(weights)
  const regions = groupShares(lines.map((l) => [l.market, l.value]), total)
  const currencies = groupShares(lines.map((l) => [l.currency, l.value]), total)

  const c = clamp01((effectiveN - 1) / 11)
  const r = clamp01((effective(regions.map((x) => x.weight)) - 1) / 2)
  const cur = clamp01((effective(currencies.map((x) => x.weight)) - 1) / 1.5)
  const score = Math.round(100 * (0.55 * c + 0.3 * r + 0.15 * cur))

  const findings: Finding[] = []
  const top = lines.reduce((a, b) => (b.value > a.value ? b : a))
  const topW = top.value / total
  if (topW > 0.25) findings.push({ kind: 'concentration', pct: topW * 100, name: top.symbol })
  if (regions[0].weight > 0.7 && regions.length >= 1) findings.push({ kind: 'region', pct: regions[0].weight * 100, key: regions[0].key })
  const crypto = regions.find((x) => x.key === 'crypto')?.weight ?? 0
  if (crypto > 0.15) findings.push({ kind: 'crypto', pct: crypto * 100 })
  const foreign = currencies.filter((x) => x.key !== 'CHF').reduce((a, x) => a + x.weight, 0)
  if (foreign > 0.5) findings.push({ kind: 'currency', pct: foreign * 100 })
  if (lines.length < 5) findings.push({ kind: 'few', count: lines.length })
  if (!findings.length) findings.push({ kind: 'balanced' })

  return { score, band: score < 40 ? 'concentrated' : score < 70 ? 'moderate' : 'diversified', effectiveN, regions, currencies, findings, complete }
}
