import { toChf, type FxRates } from './fx'
import type { Position, Quote } from './types'

export interface Slice { symbol: string; value: number; share: number }

// Répartition du portefeuille en CHF (au cours actuel si disponible, sinon au
// prix d'achat). Les plus petites lignes sont regroupées dans « Autres ».
export function allocation(positions: Position[], quotes: Record<string, Quote>, fx: FxRates | null, maxSlices = 5) {
  const bySymbol = new Map<string, number>()
  let missing = false
  for (const p of positions) {
    const price = quotes[p.symbol]?.price ?? p.buy_price
    const chf = toChf(p.quantity * price, p.currency, fx)
    if (chf === null) { missing = true; continue }
    bySymbol.set(p.symbol, (bySymbol.get(p.symbol) ?? 0) + chf)
  }
  const total = [...bySymbol.values()].reduce((a, b) => a + b, 0)
  const sorted = [...bySymbol.entries()].sort((a, b) => b[1] - a[1])
  const head = sorted.slice(0, maxSlices)
  const rest = sorted.slice(maxSlices).reduce((a, [, v]) => a + v, 0)
  const slices: Slice[] = head.map(([symbol, value]) => ({ symbol, value, share: total ? value / total : 0 }))
  if (rest > 0) slices.push({ symbol: '', value: rest, share: rest / total })
  return { slices, total, missing }
}

// Valeur totale en CHF et variation du jour (en CHF) quand les cours sont connus.
export function portfolioChf(positions: Position[], quotes: Record<string, Quote>, fx: FxRates | null) {
  let value = 0
  let cost = 0
  let dayChange = 0
  let complete = positions.length > 0
  let live = positions.length > 0
  for (const p of positions) {
    const q = quotes[p.symbol]
    if (!q) live = false
    const price = q?.price ?? p.buy_price
    const v = toChf(p.quantity * price, p.currency, fx)
    const c = toChf(p.quantity * p.buy_price, p.currency, fx)
    if (v === null || c === null) { complete = false; continue }
    value += v
    cost += c
    if (q) dayChange += v - v / (1 + q.changePct / 100)
  }
  return { value, cost, dayChange, dayChangePct: value - dayChange ? (dayChange / (value - dayChange)) * 100 : 0, complete, live }
}
