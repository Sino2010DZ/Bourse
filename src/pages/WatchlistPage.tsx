import { useI18n } from '../i18n'
import { Watchlist } from '../components/Watchlist'

export function WatchlistPage() {
  const { t } = useI18n()
  return (
    <div className="page">
      <div className="hero"><h1>{t('nav.watchlist')}</h1></div>
      <Watchlist />
    </div>
  )
}
