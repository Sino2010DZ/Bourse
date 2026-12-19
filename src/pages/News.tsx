import { useState } from 'react'
import { useI18n } from '../i18n'
import { useTheme } from '../context/ThemeContext'
import { useData } from '../context/DataContext'
import { TradingViewWidget } from '../components/TradingViewWidget'
import { displayTicker } from '../lib/symbols'

export function News() {
  const { t, lang } = useI18n()
  const { theme } = useTheme()
  const { watchlist } = useData()
  const [symbol, setSymbol] = useState<string | null>(null)
  return (
    <div className="page">
      <div className="hero">
        <h1>{t('newsPage.title')}</h1>
        <p className="muted">{t('newsPage.subtitle')}</p>
      </div>
      {watchlist.length > 0 && (
        <div className="chips" role="group" aria-label={t('newsPage.yours')}>
          <button className={`chip ${symbol === null ? 'on' : ''}`} aria-pressed={symbol === null} onClick={() => setSymbol(null)}>{t('newsPage.all')}</button>
          {watchlist.map((s) => (
            <button key={s} className={`chip ${symbol === s ? 'on' : ''}`} aria-pressed={symbol === s} onClick={() => setSymbol(s)}>{displayTicker(s)}</button>
          ))}
        </div>
      )}
      <section className="card glass">
        <TradingViewWidget widget="timeline" height="max(640px, calc(100dvh - 300px))"
          config={symbol
            ? { feedMode: 'symbol', symbol, isTransparent: true, displayMode: 'regular', width: '100%', height: '100%', colorTheme: theme, locale: lang }
            : { feedMode: 'all_symbols', isTransparent: true, displayMode: 'regular', width: '100%', height: '100%', colorTheme: theme, locale: lang }} />
      </section>
    </div>
  )
}
