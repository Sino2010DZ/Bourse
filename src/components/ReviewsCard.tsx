import { Link } from 'react-router-dom'
import { useI18n } from '../i18n'
import { useData } from '../context/DataContext'
import { displayTicker, getSymbol } from '../lib/symbols'
import { symbolPath } from './Watchlist'
import { dueNotes } from '../lib/journal'

export function ReviewsCard() {
  const { t, intl } = useI18n()
  const { notes } = useData()
  const due = dueNotes(Object.values(notes))
  if (!due.length) return null
  const todayIso = new Date().toISOString().slice(0, 10)
  return (
    <section className="card glass rise" aria-labelledby="reviews-title">
      <div className="card-head"><h2 id="reviews-title">{t('journal.reviewsTitle')}</h2></div>
      <ul className="review-list">
        {due.map((n) => (
          <li key={n.symbol}>
            <Link to={symbolPath(n.symbol)} viewTransition>
              <span style={{ minWidth: 0 }}>
                <span className="sym">{getSymbol(n.symbol)?.name ?? displayTicker(n.symbol)}</span>
                <p>{n.thesis || t('journal.reviewDue', { date: new Date(n.review_at!).toLocaleDateString(intl) })}</p>
              </span>
              <span className={`badge ${n.review_at! < todayIso ? '' : 'on'}`}>
                {n.review_at! < todayIso ? t('journal.overdue') : new Date(n.review_at!).toLocaleDateString(intl, { day: 'numeric', month: 'short' })}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
