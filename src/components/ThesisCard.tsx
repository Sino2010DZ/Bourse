import { useEffect, useState, type FormEvent } from 'react'
import { useI18n } from '../i18n'
import { useData } from '../context/DataContext'
import { Icon } from './Icon'

// « Mon journal de thèse » sur la page d'une valeur.
export function ThesisCard({ symbol }: { symbol: string }) {
  const { t, intl } = useI18n()
  const { notes, saveNote, deleteNote } = useData()
  const note = notes[symbol]
  const [thesis, setThesis] = useState(note?.thesis ?? '')
  const [target, setTarget] = useState(note?.target ? String(note.target) : '')
  const [review, setReview] = useState(note?.review_at ?? '')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setThesis(note?.thesis ?? '')
    setTarget(note?.target ? String(note.target) : '')
    setReview(note?.review_at ?? '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol, note?.updated_at])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const value = Number(target.replace(',', '.'))
    const ok = await saveNote({ symbol, thesis: thesis.trim(), target: value > 0 ? value : null, review_at: review || null })
    setSaved(ok)
    if (ok) window.setTimeout(() => setSaved(false), 2200)
  }

  return (
    <section className="card glass thesis" aria-labelledby="thesis-title">
      <div className="card-head" style={{ alignItems: 'flex-start' }}>
        <div>
          <h2 id="thesis-title"><Icon name="news" size={18} /> {t('journal.title')}</h2>
          <p className="muted small" style={{ marginTop: 4 }}>{t('journal.subtitle')}</p>
        </div>
      </div>
      <form className="form" onSubmit={submit}>
        <label>{t('journal.thesis')}
          <textarea value={thesis} onChange={(e) => setThesis(e.target.value)} rows={4} maxLength={4000} placeholder={t('journal.thesisPlaceholder')} />
        </label>
        <div className="form-row">
          <label>{t('journal.target')}<input inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} /></label>
          <label>{t('journal.review')}<input type="date" value={review} onChange={(e) => setReview(e.target.value)} /></label>
        </div>
        <div className="actions" style={{ alignItems: 'center' }}>
          <button className="btn btn-primary" type="submit">{saved ? <><Icon name="check" size={16} /> {t('journal.saved')}</> : t('journal.save')}</button>
          {note && <button type="button" className="btn" onClick={() => void deleteNote(symbol)}>{t('journal.remove')}</button>}
          {note && <span className="muted small">{t('journal.updated', { date: new Date(note.updated_at).toLocaleDateString(intl) })}</span>}
        </div>
      </form>
    </section>
  )
}
