// Horloge mondiale des bourses : sessions de cotation converties dans le fuseau
// de l'utilisateur. Fonctions pures (testées), sans jours fériés.

export interface Exchange { id: string; city: string; name: string; tz: string; open: number; close: number }

export const EXCHANGES: Exchange[] = [
  { id: 'asx', city: 'Sydney', name: 'ASX', tz: 'Australia/Sydney', open: 10 * 60, close: 16 * 60 },
  { id: 'tse', city: 'Tokyo', name: 'TSE', tz: 'Asia/Tokyo', open: 9 * 60, close: 15 * 60 + 30 },
  { id: 'hkex', city: 'Hong Kong', name: 'HKEX', tz: 'Asia/Hong_Kong', open: 9 * 60 + 30, close: 16 * 60 },
  { id: 'six', city: 'Zurich', name: 'SIX', tz: 'Europe/Zurich', open: 9 * 60, close: 17 * 60 + 30 },
  { id: 'xetra', city: 'Francfort', name: 'Xetra', tz: 'Europe/Berlin', open: 9 * 60, close: 17 * 60 + 30 },
  { id: 'lse', city: 'Londres', name: 'LSE', tz: 'Europe/London', open: 8 * 60, close: 16 * 60 + 30 },
  { id: 'nyse', city: 'New York', name: 'NYSE', tz: 'America/New_York', open: 9 * 60 + 30, close: 16 * 60 },
]

const MIN = 60_000
const DAY = 86_400_000

interface LocalParts { y: number; m: number; d: number; minutes: number; weekday: number }

export function localParts(date: Date, tz: string): LocalParts {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23',
  }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { y: +get('year'), m: +get('month'), d: +get('day'), minutes: +get('hour') * 60 + +get('minute'), weekday }
}

// Décalage (en minutes) du fuseau `tz` par rapport à UTC, à l'instant `date`.
export function tzOffset(date: Date, tz: string): number {
  const p = localParts(date, tz)
  const asUtc = Date.UTC(p.y, p.m - 1, p.d, Math.floor(p.minutes / 60), p.minutes % 60)
  return Math.round((asUtc - Math.floor(date.getTime() / MIN) * MIN) / MIN)
}

// Instant UTC correspondant à « jour (y,m,d) à `minutes` heure locale » dans `tz`.
function zonedToUtc(y: number, m: number, d: number, minutes: number, tz: string): number {
  const guess = Date.UTC(y, m - 1, d, Math.floor(minutes / 60), minutes % 60)
  const offset = tzOffset(new Date(guess), tz)
  const first = guess - offset * MIN
  // Second passage pour les changements d'heure
  return guess - tzOffset(new Date(first), tz) * MIN
}

export interface Session { start: number; end: number }

// Séance du jour local de la bourse pour une date donnée (null le week-end).
export function sessionOn(ex: Exchange, date: Date): Session | null {
  const p = localParts(date, ex.tz)
  if (p.weekday === 0 || p.weekday === 6) return null
  return { start: zonedToUtc(p.y, p.m, p.d, ex.open, ex.tz), end: zonedToUtc(p.y, p.m, p.d, ex.close, ex.tz) }
}

export interface ExchangeStatus {
  exchange: Exchange
  isOpen: boolean
  // Prochain changement : fermeture si ouverte, sinon prochaine ouverture
  nextChange: number
  // Séance utilisée pour le dessin (aujourd'hui, ou la prochaine)
  session: Session | null
}

export function exchangeStatus(ex: Exchange, now: Date): ExchangeStatus {
  const t = now.getTime()
  const today = sessionOn(ex, now)
  if (today && t >= today.start && t < today.end) return { exchange: ex, isOpen: true, nextChange: today.end, session: today }
  // Cherche la prochaine ouverture dans les 7 jours
  for (let i = 0; i < 8; i++) {
    const s = sessionOn(ex, new Date(t + i * DAY))
    if (s && s.start > t) return { exchange: ex, isOpen: false, nextChange: s.start, session: today && today.end > t - DAY ? today : s }
  }
  return { exchange: ex, isOpen: false, nextChange: t, session: today }
}

// Minutes depuis minuit dans le fuseau de l'utilisateur (0–1440), pour le cadran.
export function viewerMinutes(ms: number, viewerTz: string): number {
  return localParts(new Date(ms), viewerTz).minutes
}

// Combien de bourses sont ouvertes en même temps, et lesquelles.
export function openNow(now: Date): Exchange[] {
  return EXCHANGES.filter((ex) => exchangeStatus(ex, now).isOpen)
}

export function formatDuration(ms: number, lang: string): string {
  const total = Math.max(0, Math.round(ms / MIN))
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h >= 24) {
    const d = Math.floor(h / 24)
    return lang === 'fr' ? `${d} j ${h % 24} h` : `${d}d ${h % 24}h`
  }
  return h ? `${h} h ${String(m).padStart(2, '0')}` : `${m} min`
}
