import { useMemo, useState, type CSSProperties } from 'react'
import { useI18n } from '../i18n'
import { project } from '../lib/projection'
import { readJson, writeJson } from '../lib/storage'

interface Settings { initial: number; monthly: number; years: number; rates: [number, number, number] }
const KEY = 'tg.projection'
const COLORS = ['#64d2ff', '#0a84ff', '#bf5af2']

// Projection d'épargne : trois scénarios hypothétiques, dessinés en SVG.
export function ProjectionCard({ portfolioChf }: { portfolioChf: number | null }) {
  const { t, formatMoney, formatNumber } = useI18n()
  const [s, setS] = useState<Settings>(() => readJson<Settings>(KEY, {
    initial: Math.round(portfolioChf ?? 10_000), monthly: 300, years: 20, rates: [2, 4, 7],
  }))
  const update = (patch: Partial<Settings>) => setS((prev) => { const next = { ...prev, ...patch }; writeJson(KEY, next); return next })

  const series = useMemo(() => s.rates.map((r) => project(s.initial, s.monthly, s.years, r)), [s])
  const max = Math.max(...series.map((p) => p.at(-1)!.value), 1)
  const W = 640, H = 240, P = 8
  const x = (year: number) => P + (year / s.years) * (W - 2 * P)
  const y = (v: number) => H - P - (v / max) * (H - 2 * P)
  const path = (pts: { year: number; value: number }[]) => pts.map((p, i) => `${i ? 'L' : 'M'} ${x(p.year).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' ')
  const contributed = series[0].map((p) => ({ year: p.year, value: p.contributed }))
  const chf = (n: number) => formatMoney(n, 'CHF')
  const labels = [t('projection.prudent'), t('projection.median'), t('projection.dynamic')]
  const field = (key: 'initial' | 'monthly', label: string) => (
    <label>{label}
      <input inputMode="numeric" value={String(s[key])} onChange={(e) => update({ [key]: Math.max(0, Number(e.target.value.replace(/\D/g, '')) || 0) })} />
    </label>
  )

  return (
    <section className="card glass projection rise" aria-labelledby="proj-title">
      <div className="card-head" style={{ alignItems: 'flex-start' }}>
        <div>
          <h2 id="proj-title">{t('projection.title')}</h2>
          <p className="muted small" style={{ marginTop: 4 }}>{t('projection.subtitle')}</p>
        </div>
      </div>
      <div className="projection-grid">
        <div className="form">
          <div className="form-row">{field('initial', t('projection.initial'))}{field('monthly', t('projection.monthly'))}</div>
          {portfolioChf !== null && portfolioChf > 0 && (
            <button type="button" className="link-btn" style={{ alignSelf: 'flex-start' }} onClick={() => update({ initial: Math.round(portfolioChf) })}>{t('projection.useValue')}</button>
          )}
          <div className="slider-row">
            <label htmlFor="proj-years">{t('projection.years')}</label>
            <input id="proj-years" type="range" min={1} max={40} value={s.years} style={{ '--fill': `${((s.years - 1) / 39) * 100}%` } as CSSProperties}
              onChange={(e) => update({ years: Number(e.target.value) })} />
            <output htmlFor="proj-years">{t('projection.yearsValue', { n: s.years })}</output>
          </div>
          <span className="label" style={{ marginBottom: 0 }}>{t('projection.scenarios')}</span>
          {s.rates.map((r, i) => (
            <div className="slider-row" key={i}>
              <label htmlFor={`proj-rate-${i}`}><i className="dot-color" style={{ background: COLORS[i] }} /> {labels[i]}</label>
              <input id={`proj-rate-${i}`} type="range" min={0} max={12} step={0.5} value={r} style={{ '--fill': `${(r / 12) * 100}%` } as CSSProperties}
                onChange={(e) => { const rates = [...s.rates] as Settings['rates']; rates[i] = Number(e.target.value); update({ rates }) }} />
              <output htmlFor={`proj-rate-${i}`}>{formatNumber(r, { maximumFractionDigits: 1 })} %</output>
            </div>
          ))}
        </div>
        <div className="projection-chart">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={t('projection.title')}>
            {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={P} x2={W - P} y1={y(max * f)} y2={y(max * f)} className="proj-grid" />)}
            <path d={`${path(contributed)} L ${x(s.years)} ${H - P} L ${x(0)} ${H - P} Z`} className="proj-paid" />
            {series.map((pts, i) => <path key={i} d={path(pts)} className="proj-line" style={{ stroke: COLORS[i] }} />)}
          </svg>
          <ul className="proj-results">
            <li><span className="muted small">{t('projection.contributed')}</span><strong className="num">{chf(contributed.at(-1)!.value)}</strong></li>
            {series.map((pts, i) => (
              <li key={i}><span className="muted small"><i className="dot-color" style={{ background: COLORS[i] }} /> {labels[i]}</span><strong className="num" data-testid={`proj-${i}`}>{chf(pts.at(-1)!.value)}</strong></li>
            ))}
          </ul>
          <p className="muted small">{t('projection.after', { n: s.years })}</p>
        </div>
      </div>
    </section>
  )
}
