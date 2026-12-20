import { useMemo } from 'react'
import { useI18n, type MessageKey } from '../i18n'
import { xray, type Finding, type Share } from '../lib/diversification'
import { getSymbol, displayTicker } from '../lib/symbols'
import type { FxRates } from '../lib/fx'
import type { Position, Quote } from '../lib/types'
import { SLICE_COLORS } from './Donut'

function Gauge({ score, label }: { score: number; label: string }) {
  const r = 52
  const c = Math.PI * r // demi-cercle
  const color = score < 40 ? 'var(--down)' : score < 70 ? 'var(--warn)' : 'var(--up)'
  return (
    <svg viewBox="0 0 130 76" className="xray-gauge" role="img" aria-label={`${label} : ${score} / 100`}>
      <path d="M 13 68 A 52 52 0 0 1 117 68" className="xray-track" />
      <path d="M 13 68 A 52 52 0 0 1 117 68" className="xray-value" style={{ stroke: color, strokeDasharray: `${(score / 100) * c} ${c}` }} />
      <text x="65" y="62" textAnchor="middle" className="xray-score">{score}</text>
    </svg>
  )
}

function Bars({ title, shares, name }: { title: string; shares: Share[]; name: (k: string) => string }) {
  const { formatNumber } = useI18n()
  return (
    <div className="xray-bars">
      <h3>{title}</h3>
      <div className="xray-stack" aria-hidden="true">
        {shares.map((s, i) => <span key={s.key} style={{ width: `${s.weight * 100}%`, background: SLICE_COLORS[i % SLICE_COLORS.length] }} />)}
      </div>
      <ul>
        {shares.map((s, i) => (
          <li key={s.key}><i style={{ background: SLICE_COLORS[i % SLICE_COLORS.length] }} />{name(s.key)}<span className="num muted">{formatNumber(s.weight * 100, { maximumFractionDigits: 0 })} %</span></li>
        ))}
      </ul>
    </div>
  )
}

export function PortfolioXray({ positions, quotes, fx }: { positions: Position[]; quotes: Record<string, Quote>; fx: FxRates | null }) {
  const { t, formatNumber } = useI18n()
  const x = useMemo(() => xray(positions, quotes, fx), [positions, quotes, fx])
  const region = (k: string) => t(`xray.regionNames.${k}` as MessageKey)
  const text = (f: Finding) => t(`xray.f.${f.kind}` as MessageKey, {
    pct: formatNumber(f.pct ?? 0, { maximumFractionDigits: 0 }),
    name: f.name ? (getSymbol(f.name)?.name ?? displayTicker(f.name)) : '',
    region: f.key ? region(f.key) : '',
    count: f.count ?? 0,
  })

  return (
    <section className="card glass xray rise" aria-labelledby="xray-title">
      <div className="card-head" style={{ alignItems: 'flex-start' }}>
        <div>
          <h2 id="xray-title">{t('xray.title')}</h2>
          <p className="muted small" style={{ marginTop: 4 }}>{t('xray.subtitle')}</p>
        </div>
      </div>
      {!x ? <p className="muted small">{t('xray.empty')}</p> : (
        <div className="xray-grid">
          <div className="xray-summary">
            <Gauge score={x.score} label={t('xray.score')} />
            <strong className={`xray-band ${x.band}`}>{t(`xray.bands.${x.band}` as MessageKey)}</strong>
            <span className="muted small">{t('xray.effective', { n: formatNumber(x.effectiveN, { maximumFractionDigits: 1 }) })}</span>
          </div>
          <Bars title={t('xray.regions')} shares={x.regions} name={region} />
          <Bars title={t('xray.currencies')} shares={x.currencies} name={(k) => k} />
          <div className="xray-findings">
            <h3>{t('xray.findings')}</h3>
            <ul>{x.findings.map((f, i) => <li key={i} data-kind={f.kind}>{text(f)}</li>)}</ul>
          </div>
        </div>
      )}
    </section>
  )
}
