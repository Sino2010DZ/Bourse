import { useEffect, useState } from 'react'
import { useI18n } from '../i18n'
import { marketStatus } from '../lib/markets'

// État des données et des bourses (rafraîchi chaque minute).
export function StatusPills() {
  const { t } = useI18n()
  const [now, setNow] = useState(() => new Date())
  const [online, setOnline] = useState(() => navigator.onLine)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000)
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => { window.clearInterval(timer); window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  const markets = marketStatus(now).filter((m) => m.id !== 'xetra')
  return (
    <div className="status-pills">
      <span className="pill" title={online ? t('top.dataLive') : t('top.offline')}>
        <span className={`dot ${online ? 'live' : 'off'}`} aria-hidden="true" />
        {online ? t('top.dataLive') : t('top.offline')}
      </span>
      <span className="pill">
        {markets.map((m, i) => (
          <span key={m.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {i > 0 && <span aria-hidden="true">·</span>}
            <span className={`dot ${m.isOpen ? 'live' : ''}`} aria-hidden="true" />
            <strong>{m.label}</strong> {m.isOpen ? t('top.open') : t('top.closed')}
          </span>
        ))}
      </span>
    </div>
  )
}
