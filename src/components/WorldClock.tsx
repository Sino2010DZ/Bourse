import { useEffect, useState } from 'react'
import { useI18n, type MessageKey } from '../i18n'
import { EXCHANGES, exchangeStatus, formatDuration, viewerMinutes } from '../lib/worldClock'

const SIZE = 280
const C = SIZE / 2

function polar(minutes: number, r: number) {
  const a = (minutes / 1440) * 2 * Math.PI - Math.PI / 2
  return [C + r * Math.cos(a), C + r * Math.sin(a)]
}

function arc(from: number, to: number, r: number): string {
  // Une séance qui passe minuit (dans votre fuseau) est dessinée en deux morceaux.
  if (to < from) return `${arc(from, 1440, r)} ${arc(0, to, r)}`
  const [x0, y0] = polar(from, r)
  const [x1, y1] = polar(Math.min(to, 1439.9), r)
  const large = to - from > 720 ? 1 : 0
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`
}

// Horloge mondiale : un anneau de 24 h où chaque bourse est un arc.
export function WorldClock({ compact = false }: { compact?: boolean }) {
  const { t, lang, intl } = useI18n()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  const statuses = EXCHANGES.map((ex) => exchangeStatus(ex, now))
  const open = statuses.filter((s) => s.isOpen)
  const nowMin = viewerMinutes(now.getTime(), tz)
  const [hx, hy] = polar(nowMin, C - 6)
  const time = (ms: number) => new Date(ms).toLocaleTimeString(intl, { hour: '2-digit', minute: '2-digit', timeZone: tz })
  const city = (id: string) => t(`clock.cities.${id}` as MessageKey)

  return (
    <section className={`card glass world-clock ${compact ? 'compact' : ''}`} aria-labelledby="clock-title">
      <div className="card-head">
        <h2 id="clock-title">{t('clock.title')}</h2>
        <span className="muted small">{open.length === 0 ? t('clock.none') : open.length === 1 ? t('clock.openOne') : t('clock.openCount', { count: open.length })}</span>
      </div>
      <div className="clock-body">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="clock-dial" role="img"
          aria-label={`${t('clock.title')} — ${open.map((s) => city(s.exchange.id)).join(', ') || t('clock.none')}`}>
          {[0, 6, 12, 18].map((h) => {
            const [x, y] = polar(h * 60, C - 2)
            const [x2, y2] = polar(h * 60, C - 14)
            const [tx, ty] = polar(h * 60, C - 24)
            return (
              <g key={h}>
                <line x1={x} y1={y} x2={x2} y2={y2} className="clock-tick" />
                <text x={tx} y={ty} className="clock-hour" textAnchor="middle" dominantBaseline="central">{String(h).padStart(2, '0')}</text>
              </g>
            )
          })}
          {statuses.map((s, i) => {
            const r = C - 40 - i * 11
            const sess = s.session
            return (
              <g key={s.exchange.id}>
                <circle cx={C} cy={C} r={r} className="clock-track" />
                {sess && <path d={arc(viewerMinutes(sess.start, tz), viewerMinutes(sess.end, tz), r)} className={`clock-arc ${s.isOpen ? 'open' : ''}`} />}
              </g>
            )
          })}
          <line x1={C} y1={C} x2={hx} y2={hy} className="clock-hand" />
          <circle cx={hx} cy={hy} r={4.5} className="clock-hand-dot" />
          <circle cx={C} cy={C} r={3} className="clock-hand-dot" />
          <text x={C} y={C + 22} textAnchor="middle" className="clock-now">{time(now.getTime())}</text>
        </svg>
        {!compact && (
          <ul className="clock-legend">
            {statuses.map((s, i) => (
              <li key={s.exchange.id} className={s.isOpen ? 'open' : ''}>
                <span className="clock-ring-index" aria-hidden="true">{i + 1}</span>
                <span className="clock-city">
                  <strong>{city(s.exchange.id)}</strong>
                  <small className="muted">{s.exchange.name}{s.session ? ` · ${time(s.session.start)}–${time(s.session.end)}` : ''}</small>
                </span>
                <span className={`badge ${s.isOpen ? 'on' : ''}`}>
                  {s.isOpen
                    ? t('clock.closesIn', { d: formatDuration(s.nextChange - now.getTime(), lang) })
                    : t('clock.opensIn', { d: formatDuration(s.nextChange - now.getTime(), lang) })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
