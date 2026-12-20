import { useEffect, useState } from 'react'
import { toChf, type FxRates } from './fx'
import { readJson, writeJson } from './storage'
import type { Position } from './types'

// Effet du franc suisse : pour chaque achat en devise étrangère, compare la
// valeur en CHF du capital investi au cours du jour d'achat et au cours actuel
// (cours de référence BCE). Seul le change est isolé, pas le cours du titre.

export interface FxEffectLine {
  position: Position
  rateDate: string
  chfAtPurchase: number
  chfToday: number
  effect: number
}

export function fxEffect(positions: Position[], today: FxRates | null, history: Record<string, FxRates>) {
  const lines: FxEffectLine[] = []
  let missingDates = 0
  for (const p of positions) {
    if (p.currency === 'CHF') continue
    if (!p.bought_at) { missingDates++; continue }
    const past = history[p.bought_at]
    const cost = p.quantity * p.buy_price
    const then = past ? toChf(cost, p.currency, past) : null
    const now = toChf(cost, p.currency, today)
    if (then === null || now === null || !past) continue
    lines.push({ position: p, rateDate: past.date, chfAtPurchase: then, chfToday: now, effect: now - then })
  }
  const total = lines.reduce((a, l) => a + l.effect, 0)
  const invested = lines.reduce((a, l) => a + l.chfAtPurchase, 0)
  return { lines, total, pct: invested ? (total / invested) * 100 : 0, missingDates }
}

const HIST_KEY = 'tg.fx.history'

// Cours historiques (immuables : gardés sur l'appareil une fois téléchargés).
export function useFxHistory(dates: string[]): Record<string, FxRates> {
  const key = [...new Set(dates)].sort().join(',')
  const [history, setHistory] = useState<Record<string, FxRates>>(() => readJson(HIST_KEY, {}))
  useEffect(() => {
    const missing = key.split(',').filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !history[d])
    if (!missing.length) return
    let cancelled = false
    Promise.all(missing.map((d) =>
      fetch(`https://api.frankfurter.dev/v1/${d}?base=CHF`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j: { date: string; rates: Record<string, number> } | null) => (j ? [d, { date: j.date, rates: j.rates, fetchedAt: Date.now() }] as const : null))
        .catch(() => null),
    )).then((results) => {
      if (cancelled) return
      const next = { ...history }
      for (const r of results) if (r) next[r[0]] = r[1]
      writeJson(HIST_KEY, next)
      setHistory(next)
    })
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return history
}
