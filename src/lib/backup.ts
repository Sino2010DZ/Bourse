import { isValidTvSymbol, getSymbol } from './symbols'
import { toChf, type FxRates } from './fx'
import type { AlertDirection, InvestmentNote, Position, PriceAlert } from './types'

// Sauvegarde complète des données personnelles (fichier JSON) et export du
// portefeuille en tableur (CSV lisible par Excel, Numbers, LibreOffice).

export interface Backup {
  app: 'tradevantage'
  version: 1
  exportedAt: string
  watchlist: string[]
  positions: Omit<Position, 'id'>[]
  alerts: { symbol: string; direction: AlertDirection; target: number }[]
  notes: Omit<InvestmentNote, 'updated_at'>[]
}

export function makeBackup(data: { watchlist: string[]; positions: Position[]; alerts: PriceAlert[]; notes: InvestmentNote[] }, now = new Date()): Backup {
  return {
    app: 'tradevantage',
    version: 1,
    exportedAt: now.toISOString(),
    watchlist: [...data.watchlist],
    positions: data.positions.map(({ symbol, quantity, buy_price, currency, bought_at }) => ({ symbol, quantity, buy_price, currency, bought_at })),
    alerts: data.alerts.filter((a) => a.active).map(({ symbol, direction, target }) => ({ symbol, direction, target })),
    notes: data.notes.map(({ symbol, thesis, target, review_at }) => ({ symbol, thesis, target, review_at })),
  }
}

const isDate = (v: unknown) => v === null || (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v))
const isPos = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v > 0

// Lit un fichier de sauvegarde ; ignore toute ligne invalide (fichier modifié à la main).
export function parseBackup(text: string): Backup | null {
  let raw: Record<string, unknown>
  try { raw = JSON.parse(text) } catch { return null }
  if (!raw || raw.app !== 'tradevantage' || raw.version !== 1) return null
  const arr = (k: string) => (Array.isArray(raw[k]) ? (raw[k] as Record<string, unknown>[]) : [])
  return {
    app: 'tradevantage',
    version: 1,
    exportedAt: String(raw.exportedAt ?? ''),
    watchlist: [...new Set((Array.isArray(raw.watchlist) ? raw.watchlist : []).filter((s): s is string => typeof s === 'string' && isValidTvSymbol(s)))],
    positions: arr('positions')
      .filter((p) => typeof p.symbol === 'string' && isValidTvSymbol(p.symbol) && isPos(p.quantity) && typeof p.buy_price === 'number' && p.buy_price >= 0
        && typeof p.currency === 'string' && /^[A-Z]{3}$/.test(p.currency) && isDate(p.bought_at ?? null))
      .map((p) => ({ symbol: p.symbol as string, quantity: p.quantity as number, buy_price: p.buy_price as number, currency: p.currency as string, bought_at: (p.bought_at as string | null) ?? null })),
    alerts: arr('alerts')
      .filter((a) => typeof a.symbol === 'string' && isValidTvSymbol(a.symbol) && (a.direction === 'above' || a.direction === 'below') && isPos(a.target))
      .map((a) => ({ symbol: a.symbol as string, direction: a.direction as AlertDirection, target: a.target as number })),
    notes: arr('notes')
      .filter((n) => typeof n.symbol === 'string' && isValidTvSymbol(n.symbol) && typeof n.thesis === 'string' && isDate(n.review_at ?? null) && (n.target == null || isPos(n.target)))
      .map((n) => ({ symbol: n.symbol as string, thesis: (n.thesis as string).slice(0, 4000), target: (n.target as number | null) ?? null, review_at: (n.review_at as string | null) ?? null })),
  }
}

const csvCell = (v: string | number | null) => {
  const s = v === null ? '' : String(v)
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

// Portefeuille au format CSV (séparateur « ; » comme Excel en Suisse et en France).
export function positionsCsv(positions: Position[], fx: FxRates | null, lang: 'fr' | 'en'): string {
  const head = lang === 'fr'
    ? ['Symbole', 'Nom', 'Quantité', 'Prix d’achat', 'Devise', 'Date d’achat', 'Investi', 'Investi en CHF (cours BCE du jour)']
    : ['Symbol', 'Name', 'Quantity', 'Buy price', 'Currency', 'Purchase date', 'Invested', 'Invested in CHF (today’s ECB rate)']
  const num = (n: number) => (lang === 'fr' ? String(Math.round(n * 100) / 100).replace('.', ',') : String(Math.round(n * 100) / 100))
  const rows = positions.map((p) => {
    const cost = p.quantity * p.buy_price
    const chf = toChf(cost, p.currency, fx)
    return [p.symbol, getSymbol(p.symbol)?.name ?? '', num(p.quantity), num(p.buy_price), p.currency, p.bought_at ?? '', num(cost), chf === null ? '' : num(chf)]
  })
  return '\ufeff' + [head, ...rows].map((r) => r.map(csvCell).join(';')).join('\r\n') + '\r\n'
}

export function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
