import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useI18n, type MessageKey } from '../i18n'
import { useTheme } from '../context/ThemeContext'
import { useData } from '../context/DataContext'
import { TradingViewWidget } from '../components/TradingViewWidget'
import { Watchlist, Change } from '../components/Watchlist'
import { Icon } from '../components/Icon'
import { AdSlot } from '../components/AdSlot'
import { displayTicker, getSymbol } from '../lib/symbols'
import { useQuotes } from '../lib/useQuotes'
import { Segmented } from '../components/Segmented'
import { AnimatedNumber } from '../components/AnimatedNumber'
import { readJson, writeJson } from '../lib/storage'
import { LAST_SYMBOL_KEY } from './Charts'
import { ThesisCard } from '../components/ThesisCard'
import { SymbolSearch } from '../components/SymbolSearch'
import { useThesisGuard } from '../components/ThesisGuard'

// Périodes du graphique : intervalle des bougies + plage affichée.
export const PERIODS = {
  d1: { interval: '5', range: '1D' },
  w1: { interval: '30', range: '5D' },
  m1: { interval: '60', range: '1M' },
  y1: { interval: 'D', range: '12M' },
  y5: { interval: 'W', range: '60M' },
} as const
type Period = keyof typeof PERIODS

export function SymbolPage() {
  const { symbol = '' } = useParams()
  const tv = decodeURIComponent(symbol).toUpperCase()
  const info = getSymbol(tv)
  const { t, lang, formatMoney } = useI18n()
  const { theme } = useTheme()
  const { watchlist, addWatch, removeWatch, watchLimit } = useData()
  const [period, setPeriod] = useState<Period>('y1')
  const [mode, setModeState] = useState<'candles' | 'line'>(() => readJson('tg.chartMode', 'candles'))
  const setMode = (m: 'candles' | 'line') => { setModeState(m); writeJson('tg.chartMode', m) }
  // Comparaison avec une autre valeur (gardée dans l'adresse : ?vs=SIX:NOVN)
  const [params, setParams] = useSearchParams()
  const vs = params.get('vs')?.toUpperCase() ?? null
  const versus = vs && vs !== tv ? getSymbol(vs) : null
  const [picking, setPicking] = useState(false)
  const setVersus = (sym: string | null) => {
    setPicking(false)
    setParams(sym ? { vs: sym } : {}, { replace: true })
  }
  const chartMode = versus ? 'candles' : mode
  const [msg, setMsg] = useState<string | null>(null)
  const { quotes } = useQuotes(info ? [tv] : [])
  const guard = useThesisGuard()
  const q = quotes[tv]

  useEffect(() => { if (info) writeJson(LAST_SYMBOL_KEY, tv) }, [tv, info])

  if (!info) return <div className="page"><p>{t('notFound')}</p></div>

  const inList = watchlist.includes(tv)
  const toggle = async () => {
    if (inList) { if (await guard(tv, 'watch')) await removeWatch(tv); return }
    const r = await addWatch(tv)
    setMsg(r === 'limit' ? t('watchlist.limitReached', { limit: watchLimit }) : null)
  }

  return (
    <div className="page symbol-page">
      <div className="symbol-layout">
        <div className="symbol-side"><Watchlist compact current={tv} /></div>
        <div className="symbol-main">
          <div className="symbol-head">
            <Link to="/watchlist" viewTransition className="icon-btn back" aria-label={t('common.back')}><Icon name="back" /></Link>
            <div>
              <h1>{info.name} <span className="muted ticker">{displayTicker(tv)}</span></h1>
              <p className="muted small">{tv.split(':')[0]} · {t(`search.types.${info.type}`)} · {info.currency}</p>
            </div>
            {q && (
              <div className="head-quote">
                <AnimatedNumber className="price big" value={q.price} format={(n) => formatMoney(n, info.currency === 'GBX' ? null : info.currency)} />
                <Change pct={q.changePct} />
              </div>
            )}
          </div>

          <div className="actions symbol-actions">
            <button className={`btn ${inList ? '' : 'btn-primary'}`} onClick={() => void toggle()}>
              <Icon name={inList ? 'check' : 'plus'} size={18} /> {inList ? t('watchlist.added') : t('watchlist.add')}
            </button>
            <Link className="btn" to={`/alerts?symbol=${encodeURIComponent(tv)}`}><Icon name="bell" size={18} /> {t('symbol.setAlert')}</Link>
            <Link className="btn" to={`/portfolio?symbol=${encodeURIComponent(tv)}`}><Icon name="portfolio" size={18} /> {t('symbol.addPosition')}</Link>
          </div>
          {msg && <p className="notice warn" role="alert">{msg} <Link to="/pricing">{t('common.upgrade')}</Link></p>}

          <section className="card glass chart-card">
            <div className="card-head" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
              <Segmented label={t('symbol.periodsLabel')} value={period} onChange={setPeriod}
                options={(Object.keys(PERIODS) as Period[]).map((p) => ({ value: p, label: t(`symbol.periods.${p}` as MessageKey) }))} />
              <div className="actions" style={{ alignItems: 'center' }}>
              {versus ? (
                <span className="chip on compare-chip">{t('symbol.versus', { name: versus.name })}
                  <button type="button" className="chip-x" aria-label={t('symbol.removeCompare')} onClick={() => setVersus(null)}><Icon name="close" size={14} /></button>
                </span>
              ) : (
                <button type="button" className="btn btn-sm" onClick={() => setPicking((v) => !v)} aria-expanded={picking}><Icon name="compare" size={16} /> {t('symbol.compare')}</button>
              )}
              <Segmented label={t('symbol.chartType')} role="radiogroup" value={chartMode} onChange={(m) => { if (versus) setVersus(null); setMode(m) }}
                options={[{ value: 'candles', label: t('symbol.candles') }, { value: 'line', label: t('symbol.line') }]} />
              </div>
            </div>
            {picking && (
              <div className="compare-search" aria-label={t('symbol.compareWith')}>
                <SymbolSearch autoFocus onSelect={(s2) => setVersus(s2.tv)} />
              </div>
            )}
            {chartMode === 'line' ? (
              <TradingViewWidget widget="symbol-overview" className="chart" attribution={false}
                config={{
                  symbols: [[info.name, `${tv}|${PERIODS[period].range}`]], chartOnly: true, width: '100%', height: '100%', autosize: true,
                  locale: lang, colorTheme: theme, showVolume: false, showMA: false, hideDateRanges: true, hideMarketStatus: true,
                  scalePosition: 'right', scaleMode: 'Normal', chartType: 'area', isTransparent: true, backgroundColor: 'rgba(0,0,0,0)',
                  lineWidth: 2, lineColor: theme === 'dark' ? '#0a84ff' : '#007aff',
                  topColor: theme === 'dark' ? 'rgba(10,132,255,0.28)' : 'rgba(0,122,255,0.18)', bottomColor: 'rgba(0,122,255,0)',
                  gridLineColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                  fontColor: theme === 'dark' ? 'rgba(235,240,255,0.6)' : 'rgba(20,24,40,0.55)',
                }} />
            ) : (
            <TradingViewWidget widget="advanced-chart" className="chart candles"
              config={{
                autosize: true,
                symbol: tv,
                interval: PERIODS[period].interval,
                range: PERIODS[period].range,
                timezone: 'Europe/Zurich',
                theme,
                style: '1',
                locale: lang,
                backgroundColor: theme === 'dark' ? '#0e1322' : '#fbfcff',
                gridColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                hide_side_toolbar: true,
                hide_top_toolbar: false,
                allow_symbol_change: false,
                save_image: false,
                calendar: false,
                withdateranges: false,
                studies: ['MASimple@tv-basicstudies'],
                ...(versus ? { compareSymbols: [{ symbol: versus.tv, position: 'SameScale' }] } : {}),
                support_host: 'https://www.tradingview.com',
              }} />
            )}
            <p className="muted small">{chartMode === 'candles' ? `${t('symbol.indicators')} · ` : ''}{t('watchlist.delayed')}</p>
          </section>

          <div className="grid-2">
            <section className="card glass">
              <h2>{t('symbol.overview')}</h2>
              <TradingViewWidget widget="symbol-info" height={190}
                config={{ symbol: tv, width: '100%', locale: lang, colorTheme: theme, isTransparent: true }} />
            </section>
            <section className="card glass">
              <h2>{t('symbol.news')}</h2>
              <TradingViewWidget widget="timeline" height={420}
                config={{ feedMode: 'symbol', symbol: tv, isTransparent: true, displayMode: 'regular', width: '100%', height: '100%', colorTheme: theme, locale: lang }} />
            </section>
          </div>
          <ThesisCard symbol={tv} />
          <AdSlot slot={import.meta.env.VITE_ADSENSE_SLOT_SYMBOL} />
        </div>
      </div>
    </div>
  )
}
