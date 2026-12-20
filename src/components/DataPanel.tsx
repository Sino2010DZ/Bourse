import { useRef, useState } from 'react'
import { useI18n } from '../i18n'
import { useData } from '../context/DataContext'
import { useFxChf } from '../lib/fx'
import { download, makeBackup, parseBackup, positionsCsv } from '../lib/backup'
import { Icon } from './Icon'

// Paramètres → Mes données : sauvegarde, restauration et export tableur.
export function DataPanel() {
  const { t, lang } = useI18n()
  const data = useData()
  const fx = useFxChf(data.positions.some((p) => p.currency !== 'CHF'))
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const day = new Date().toISOString().slice(0, 10)

  const exportJson = () => {
    const b = makeBackup({ watchlist: data.watchlist, positions: data.positions, alerts: data.alerts, notes: Object.values(data.notes) })
    download(`tradevantage-sauvegarde-${day}.json`, JSON.stringify(b, null, 2), 'application/json')
  }
  const exportCsv = () => download(`tradevantage-portefeuille-${day}.csv`, positionsCsv(data.positions, fx, lang === 'fr' ? 'fr' : 'en'), 'text/csv;charset=utf-8')
  const onFile = async (file?: File) => {
    if (!file) return
    const b = parseBackup(await file.text())
    if (!b) return setMessage({ ok: false, text: t('dataPage.invalid') })
    const r = await data.importBackup(b)
    setMessage({ ok: true, text: t('dataPage.imported', r) })
  }

  return (
    <section className="card glass settings" aria-labelledby="data-title">
      <div>
        <h2 id="data-title">{t('dataPage.title')}</h2>
        <p className="muted small" style={{ marginTop: 4 }}>{t('dataPage.subtitle')}</p>
      </div>
      <div className="actions">
        <button className="btn btn-sm" onClick={exportJson}><Icon name="download" size={16} /> {t('dataPage.export')}</button>
        <button className="btn btn-sm" onClick={() => fileRef.current?.click()}><Icon name="upload" size={16} /> {t('dataPage.import')}</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden aria-label={t('dataPage.import')}
          onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = '' }} />
      </div>
      <div>
        <button className="btn btn-sm" onClick={exportCsv} disabled={!data.positions.length}><Icon name="download" size={16} /> {t('dataPage.csv')}</button>
        <p className="muted small" style={{ marginTop: 6 }}>{t('dataPage.csvHint')}</p>
      </div>
      {message && <p className={`notice ${message.ok ? 'ok' : 'warn'}`} role="status">{message.text}</p>}
    </section>
  )
}
