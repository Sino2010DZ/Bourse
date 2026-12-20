import { useState } from 'react'
import { useI18n } from '../i18n'
import { useTheme } from '../context/ThemeContext'
import { Segmented } from '../components/Segmented'
import { TradingViewWidget } from '../components/TradingViewWidget'
import { CATALOG, displayTicker, WIDGET_RESTRICTED, type Market } from '../lib/symbols'
import { INDICES } from './Home'
import { WorldClock } from '../components/WorldClock'

type Region = 'indices' | Market

export function Markets() {
  const { t, lang } = useI18n()
  const { theme } = useTheme()
  const [region, setRegion] = useState<Region>('ch')
  const symbols = region === 'indices'
    ? INDICES.map((i) => ({ name: i.tv, displayName: i.name }))
    : CATALOG.filter((s) => s.market === region && !WIDGET_RESTRICTED.has(s.tv)).slice(0, 40).map((s) => ({ name: s.tv, displayName: `${displayTicker(s.tv)} · ${s.name}` }))
  const heatmap = region === 'us' ? 'stock-heatmap' : region === 'crypto' ? 'crypto-coins-heatmap' : null

  const regions: { value: Region; label: string }[] = [
    { value: 'ch', label: t('search.filters.ch') },
    { value: 'us', label: t('search.filters.us') },
    { value: 'eu', label: t('search.filters.eu') },
    { value: 'crypto', label: t('search.filters.crypto') },
    { value: 'indices', label: t('home.indices') },
  ]

  return (
    <div className="page">
      <div className="hero">
        <h1>{t('markets.title')}</h1>
        <p className="muted">{t('markets.subtitle')}</p>
      </div>
      <WorldClock />
      <Segmented label={t('markets.title')} value={region} onChange={setRegion} options={regions} />
      <section className="card glass">
        <div className="card-head"><h2>{t('markets.quotes')}</h2></div>
        <TradingViewWidget widget="market-quotes" height={Math.min(1100, 120 + symbols.length * 52)}
          config={{ width: '100%', height: '100%', isTransparent: true, showSymbolLogo: true, colorTheme: theme, locale: lang,
            symbolsGroups: [{ name: regions.find((r) => r.value === region)!.label, symbols }] }} />
      </section>
      {heatmap && (
        <section className="card glass">
          <div className="card-head"><h2>{t('markets.heatmap')}</h2></div>
          <TradingViewWidget widget={heatmap} height={560}
            config={heatmap === 'stock-heatmap'
              ? { dataSource: 'SPX500', grouping: 'sector', blockSize: 'market_cap_basic', blockColor: 'change', locale: lang, colorTheme: theme, hasTopBar: false, isTransparent: true, width: '100%', height: '100%' }
              : { dataSource: 'Crypto', blockSize: 'market_cap_calc', blockColor: 'change', locale: lang, colorTheme: theme, hasTopBar: false, isTransparent: true, width: '100%', height: '100%' }} />
        </section>
      )}
    </div>
  )
}
