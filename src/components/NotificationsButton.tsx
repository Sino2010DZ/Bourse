import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'
import { useData } from '../context/DataContext'
import { Icon } from './Icon'

// Cloche : signale les alertes déclenchées ces 7 derniers jours.
export function NotificationsButton() {
  const { t } = useI18n()
  const { alerts } = useData()
  const week = Date.now() - 7 * 86_400_000
  const recent = alerts.filter((a) => a.triggered_at && new Date(a.triggered_at).getTime() > week).length
  const label = recent ? `${t('top.notifications')} (${recent})` : `${t('top.notifications')} — ${t('top.noNotifications')}`
  return (
    <Link to="/alerts" viewTransition className="icon-btn" aria-label={label} title={label}>
      <Icon name="bell" />
      {recent > 0 && <span className="badge-dot" aria-hidden="true" />}
    </Link>
  )
}
