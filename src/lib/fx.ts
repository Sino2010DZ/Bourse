import { useEffect, useState } from 'react'
import { readJson, writeJson } from './storage'

// Taux de change de référence de la Banque centrale européenne (gratuits,
// via frankfurter.dev). Base CHF : 1 CHF = rates[X] unités de X.
export interface FxRates { date: string; rates: Record<string, number>; fetchedAt: number }

const KEY = 'tg.fx.chf'
const TTL = 6 * 3600_000

export function toChf(amount: number, currency: string, fx: FxRates | null): number | null {
  if (currency === 'CHF') return amount
  if (!fx) return null
  if (currency === 'GBX') return fx.rates.GBP ? amount / 100 / fx.rates.GBP : null
  const r = fx.rates[currency]
  return r ? amount / r : null
}

export function useFxChf(enabled = true): FxRates | null {
  const [fx, setFx] = useState<FxRates | null>(() => readJson<FxRates | null>(KEY, null))
  useEffect(() => {
    if (!enabled) return
    if (fx && Date.now() - fx.fetchedAt < TTL) return
    let cancelled = false
    fetch('https://api.frankfurter.dev/v1/latest?base=CHF')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { date: string; rates: Record<string, number> }) => {
        const next = { date: d.date, rates: d.rates, fetchedAt: Date.now() }
        writeJson(KEY, next)
        if (!cancelled) setFx(next)
      })
      .catch(() => { /* reste sur la dernière valeur connue */ })
    return () => { cancelled = true }
  }, [enabled, fx])
  return fx
}
