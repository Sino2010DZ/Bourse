// Heures d'ouverture des principales bourses (jours fériés non pris en compte).
export interface MarketHours { id: 'six' | 'xetra' | 'nyse' | 'crypto'; label: string; tz: string; open: number; close: number; always?: boolean }

export const MARKET_HOURS: MarketHours[] = [
  { id: 'six', label: 'SIX', tz: 'Europe/Zurich', open: 9 * 60, close: 17 * 60 + 30 },
  { id: 'xetra', label: 'Xetra', tz: 'Europe/Berlin', open: 9 * 60, close: 17 * 60 + 30 },
  { id: 'nyse', label: 'NYSE', tz: 'America/New_York', open: 9 * 60 + 30, close: 16 * 60 },
  { id: 'crypto', label: 'Crypto', tz: 'UTC', open: 0, close: 24 * 60, always: true },
]

function localParts(date: Date, tz: string) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return { weekday: get('weekday'), minutes: Number(get('hour')) * 60 + Number(get('minute')) }
}

export function isMarketOpen(m: MarketHours, date = new Date()): boolean {
  if (m.always) return true
  const { weekday, minutes } = localParts(date, m.tz)
  if (weekday === 'Sat' || weekday === 'Sun') return false
  return minutes >= m.open && minutes < m.close
}

export function marketStatus(date = new Date()) {
  return MARKET_HOURS.filter((m) => !m.always).map((m) => ({ ...m, isOpen: isMarketOpen(m, date) }))
}
