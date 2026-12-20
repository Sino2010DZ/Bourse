import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'
import { fxEffect, useFxHistory } from '../lib/fxEffect'
import { displayTicker, getSymbol } from '../lib/symbols'
import { symbolPath } from './Watchlist'
import type { FxRates } from '../lib/fx'
import type { Position } from '../lib/types'

export function FxImpact({ positions, fx }: { positions: Position[]; fx: FxRates | null }) {
  const { t, formatMoney, formatNumber, intl } = useI18n()
  const foreign = positions.filter((p) => p.currency !== 'CHF')
  const history = useFxHistory(foreign.map((p) => p.bought_at ?? '').filter(Boolean))
  const r = useMemo(() => fxEffect(positions, fx, history), [positions, fx, history])
  const chf = (n: number) => formatMoney(n, 'CHF')
  const signed = (n: number) => `${n >= 0 ? '+' : '−'}${chf(Math.abs(n))}`

  return (
    <section className="card glass fx-impact rise" aria-labelledby="fx-title">
      <div className="card-head" style={{ alignItems: 'flex-start' }}>
        <div>
          <h2 id="fx-title">{t('fxImpact.title')}</h2>
          <p className="muted small" style={{ marginTop: 4 }}>{t('fxImpact.subtitle')}</p>
        </div>
      </div>
      {foreign.length === 0 ? <p className="muted small">{t('fxImpact.none')}</p> : (
        <>
          {r.lines.length > 0 && (
            <div className="fx-total">
              <span className="muted small">{t('fxImpact.total')}</span>
              <span className={`price big ${r.total >= 0 ? 'up' : 'down'}`} data-testid="fx-total">{signed(r.total)}</span>
              <span className={`change change-pill ${r.total >= 0 ? 'up' : 'down'}`}>{r.pct >= 0 ? '+' : ''}{formatNumber(r.pct, { maximumFractionDigits: 1 })} %</span>
              <p className="small">{t(r.total >= 0 ? 'fxImpact.gain' : 'fxImpact.loss', { amount: chf(Math.abs(r.total)) })}</p>
            </div>
          )}
          <ul className="fx-lines">
            {r.lines.map((l) => (
              <li key={l.position.id}>
                <Link to={symbolPath(l.position.symbol)} viewTransition className="sym">{displayTicker(l.position.symbol)}</Link>
                <span className="muted small">
                  {getSymbol(l.position.symbol)?.name} · {l.position.currency} · {t('fxImpact.line', {
                    invested: chf(l.chfAtPurchase), date: new Date(l.rateDate).toLocaleDateString(intl), today: chf(l.chfToday),
                  })}
                </span>
                <span className={`num change ${l.effect >= 0 ? 'up' : 'down'}`}>{signed(l.effect)}</span>
              </li>
            ))}
          </ul>
          {r.missingDates > 0 && <p className="notice small">{t('fxImpact.missing')}</p>}
        </>
      )}
    </section>
  )
}
