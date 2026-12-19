import { useI18n } from '../i18n'
import { useTheme } from '../context/ThemeContext'
import { TradingViewWidget } from '../components/TradingViewWidget'

export function Calendar() {
  const { t, lang } = useI18n()
  const { theme } = useTheme()
  return (
    <div className="page">
      <div className="hero">
        <h1>{t('calendarPage.title')}</h1>
        <p className="muted">{t('calendarPage.subtitle')}</p>
      </div>
      <section className="card glass">
        <TradingViewWidget widget="events" height="max(640px, calc(100dvh - 300px))"
          config={{ colorTheme: theme, isTransparent: true, width: '100%', height: '100%', locale: lang, importanceFilter: '0,1', countryFilter: 'ch,us,eu,de,fr,gb,it,jp,cn' }} />
      </section>
    </div>
  )
}
