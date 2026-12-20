import { useMemo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'
import { useTheme } from '../context/ThemeContext'
import { useData } from '../context/DataContext'
import { TradingViewWidget } from '../components/TradingViewWidget'
import { Watchlist } from '../components/Watchlist'
import { Segmented } from '../components/Segmented'
import { AnimatedNumber } from '../components/AnimatedNumber'
import { Donut, SLICE_COLORS } from '../components/Donut'
import { AdSlot } from '../components/AdSlot'
import { Icon } from '../components/Icon'
import { WorldClock } from '../components/WorldClock'
import { ReviewsCard } from '../components/ReviewsCard'
import { BriefingButton } from '../components/BriefingButton'
import { useQuotes } from '../lib/useQuotes'
import { useFxChf } from '../lib/fx'
import { allocation, portfolioChf } from '../lib/allocation'
import { displayTicker, getSymbol } from '../lib/symbols'

// Indices disponibles dans les widgets gratuits de TradingView (vérifiés).
export const INDICES = [
  { tv: 'SIX:SMI', name: 'SMI' },
  { tv: 'FOREXCOM:SPXUSD', name: 'S&P 500' },
  { tv: 'FOREXCOM:NSXUSD', name: 'Nasdaq 100' },
  { tv: 'FOREXCOM:DJI', name: 'Dow Jones' },
  { tv: 'XETR:DAX', name: 'DAX' },
  { tv: 'INDEX:SX5E', name: 'Euro Stoxx 50' },
  { tv: 'INDEX:CAC40', name: 'CAC 40' },
  { tv: 'FOREXCOM:UKXGBP', name: 'FTSE 100' },
  { tv: 'BITSTAMP:BTCUSD', name: 'Bitcoin' },
  { tv: 'FX_IDC:EURCHF', name: 'EUR/CHF' },
  { tv: 'FX_IDC:USDCHF', name: 'USD/CHF' },
  { tv: 'OANDA:XAUUSD', name: 'Or' },
]
const CHART_CHOICES = ['SIX:SMI', 'FOREXCOM:SPXUSD', 'FOREXCOM:NSXUSD', 'XETR:DAX', 'BITSTAMP:BTCUSD'] as const
type ChartChoice = (typeof CHART_CHOICES)[number]

function greetingKey(h: number) {
  return h < 12 ? 'home.morning' : h < 18 ? 'home.afternoon' : 'home.evening'
}

export function Home() {
  const { t, lang, intl, formatMoney, formatNumber } = useI18n()
  const { theme } = useTheme()
  const { positions, watchlist, alerts } = useData()
  const [chart, setChart] = useState<ChartChoice>('SIX:SMI')
  const fx = useFxChf(positions.some((p) => p.currency !== 'CHF'))
  const { quotes } = useQuotes(positions.map((p) => p.symbol))
  const pf = useMemo(() => portfolioChf(positions, quotes, fx), [positions, quotes, fx])
  const alloc = useMemo(() => allocation(positions, quotes, fx), [positions, quotes, fx])
  const now = new Date()
  const chf = (n: number) => formatMoney(n, 'CHF')

  return (
    <div className="page">
      <div className="hero rise">
        <h1>{t(greetingKey(now.getHours()) as 'home.morning')}</h1>
        <div className="hero-row">
          <p className="muted">{now.toLocaleDateString(intl, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <BriefingButton />
        </div>
      </div>

      <div className="dash">
        <div className="dash-col" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
          <div className="dash-hero">
            <section className="card glass portfolio-hero rise lift" style={{ '--i': 1 } as CSSProperties} aria-labelledby="pf-title">
              <span className="label" id="pf-title">{t('home.portfolioValue')}</span>
              {positions.length === 0 ? (
                <>
                  <span className="price huge">{chf(0)}</span>
                  <p className="muted small">{t('home.noPositions')}</p>
                  <Link to="/portfolio" viewTransition className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}><Icon name="plus" size={16} /> {t('home.addPositions')}</Link>
                </>
              ) : (
                <>
                  <AnimatedNumber className="price huge" value={pf.value} format={chf} />
                  {pf.live ? (
                    <div className="row">
                      <span className={`change change-pill ${pf.dayChange >= 0 ? 'up' : 'down'}`}>
                        {pf.dayChange >= 0 ? '+' : ''}{chf(pf.dayChange)} · {pf.dayChangePct >= 0 ? '+' : ''}{formatNumber(pf.dayChangePct, { maximumFractionDigits: 2 })} %
                      </span>
                      <span className="muted small">{t('home.today')}</span>
                    </div>
                  ) : <span className="muted small">{t('home.atCost')} · {t('home.positions', { count: positions.length })}</span>}
                  <p className="muted small">{fx ? t('home.fxNote', { date: new Date(fx.date).toLocaleDateString(intl) }) : pf.complete ? '' : t('home.fxMissing')}</p>
                </>
              )}
              <dl className="mini-stats">
                <div><dt>{t('home.statPositions')}</dt><dd className="num">{positions.length}</dd></div>
                <div><dt>{t('home.statFavorites')}</dt><dd className="num">{watchlist.length}</dd></div>
                <div><dt>{t('home.statAlerts')}</dt><dd className="num">{alerts.filter((a) => a.active).length}</dd></div>
              </dl>
            </section>

            <section className="card glass main-chart rise" style={{ '--i': 2 } as CSSProperties} aria-label={t('home.mainChart')}>
              <div className="card-head" style={{ marginBottom: 0 }}>
                <Segmented label={t('home.mainChart')} value={chart} onChange={setChart}
                  options={CHART_CHOICES.map((c) => ({ value: c, label: INDICES.find((i) => i.tv === c)?.name ?? c }))} />
                <Link to={`/s/${encodeURIComponent(chart)}`} viewTransition className="icon-btn" aria-label={t('nav.charts')}><Icon name="external" size={18} /></Link>
              </div>
              <TradingViewWidget widget="symbol-overview" className="chart" attribution={false}
                config={{
                  symbols: [[INDICES.find((i) => i.tv === chart)?.name ?? chart, `${chart}|12M`]],
                  chartOnly: false, width: '100%', height: '100%', autosize: true, locale: lang, colorTheme: theme,
                  showVolume: false, showMA: false, hideDateRanges: false, hideMarketStatus: true, hideSymbolLogo: false,
                  scalePosition: 'right', scaleMode: 'Normal', chartType: 'area', isTransparent: true, backgroundColor: 'rgba(0,0,0,0)',
                  fontFamily: '-apple-system, BlinkMacSystemFont, Trebuchet MS, Roboto, Ubuntu, sans-serif', fontSize: '11',
                  lineWidth: 2, lineType: 0, lineColor: theme === 'dark' ? '#0a84ff' : '#007aff',
                  topColor: theme === 'dark' ? 'rgba(10,132,255,0.28)' : 'rgba(0,122,255,0.18)', bottomColor: 'rgba(0,122,255,0)',
                  gridLineColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                  fontColor: theme === 'dark' ? 'rgba(235,240,255,0.6)' : 'rgba(20,24,40,0.55)',
                  dateRanges: ['1d|1', '1m|30', '12m|1D', '60m|1W', 'all|1M'],
                }} />
            </section>
          </div>

          <section className="card glass rise" style={{ '--i': 3 } as CSSProperties} aria-labelledby="idx-title">
            <div className="card-head"><h2 id="idx-title">{t('home.indices')}</h2><Link to="/markets" viewTransition>{t('home.seeAll')}</Link></div>
            <TradingViewWidget widget="market-quotes" height={420}
              config={{
                width: '100%', height: '100%', isTransparent: true, showSymbolLogo: true, colorTheme: theme, locale: lang,
                symbolsGroups: [{ name: t('home.indices'), symbols: INDICES.map((i) => ({ name: i.tv, displayName: i.name })) }],
              }} />
          </section>

          <section className="card glass rise" style={{ '--i': 4 } as CSSProperties} aria-labelledby="news-title">
            <div className="card-head"><h2 id="news-title">{t('home.news')}</h2><Link to="/news" viewTransition>{t('home.seeAll')}</Link></div>
            <TradingViewWidget widget="timeline" height={520}
              config={{ feedMode: 'all_symbols', isTransparent: true, displayMode: 'regular', width: '100%', height: '100%', colorTheme: theme, locale: lang }} />
          </section>
        </div>

        <div className="dash-col" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap)' }}>
          <div className="rise" style={{ '--i': 2 } as CSSProperties}>
            <Watchlist compact limit={6} title={t('home.favorites')} />
          </div>
          <ReviewsCard />

          <section className="card glass rise" style={{ '--i': 3 } as CSSProperties} aria-labelledby="alloc-title">
            <div className="card-head"><h2 id="alloc-title">{t('home.allocation')}</h2><Link to="/portfolio" viewTransition>{t('home.seeAll')}</Link></div>
            {alloc.slices.length === 0 ? <p className="muted small">{t('home.allocationEmpty')}</p> : (
              <div className="allocation">
                <Donut shares={alloc.slices.map((s) => s.share)} label={t('home.allocation')} />
                <ul className="legend">
                  {alloc.slices.map((s, i) => (
                    <li key={s.symbol || 'others'}>
                      <i style={{ background: SLICE_COLORS[i % SLICE_COLORS.length] }} />
                      <span>{s.symbol ? (getSymbol(s.symbol)?.name ?? displayTicker(s.symbol)) : t('home.others')}</span>
                      <span className="num muted">{formatNumber(s.share * 100, { maximumFractionDigits: 1 })} %</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
          <div className="rise" style={{ '--i': 4 } as CSSProperties}><WorldClock compact /></div>
          <AdSlot slot={import.meta.env.VITE_ADSENSE_SLOT_HOME} />
        </div>
      </div>
    </div>
  )
}
