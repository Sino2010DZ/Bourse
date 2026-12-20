import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useI18n } from '../i18n'
import { useData } from '../context/DataContext'
import { displayTicker, getSymbol } from '../lib/symbols'
import { Icon } from './Icon'

// Pare-feu émotionnel : avant de retirer une valeur ou une position, l'app
// relit la thèse écrite à froid et impose quelques secondes de recul.
type Kind = 'watch' | 'position'
interface Request { symbol: string; kind: Kind; resolve: (ok: boolean) => void }

const Ctx = createContext<(symbol: string, kind: Kind) => Promise<boolean>>(async () => true)
export const PAUSE_SECONDS = 3

export function ThesisGuardProvider({ children }: { children: ReactNode }) {
  const { notes } = useData()
  const [req, setReq] = useState<Request | null>(null)

  const confirmRemoval = useCallback((symbol: string, kind: Kind) => {
    // Sans thèse écrite, on ne freine que la vente d'une position.
    if (kind === 'watch' && !notes[symbol]?.thesis) return Promise.resolve(true)
    return new Promise<boolean>((resolve) => setReq({ symbol, kind, resolve }))
  }, [notes])

  const close = (ok: boolean) => { req?.resolve(ok); setReq(null) }

  return (
    <Ctx.Provider value={confirmRemoval}>
      {children}
      {req && <GuardDialog symbol={req.symbol} onClose={close} />}
    </Ctx.Provider>
  )
}

function GuardDialog({ symbol, onClose }: { symbol: string; onClose: (ok: boolean) => void }) {
  const { t, intl, formatMoney } = useI18n()
  const { notes } = useData()
  const note = notes[symbol]
  const [left, setLeft] = useState(PAUSE_SECONDS)
  const keepRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    keepRef.current?.focus()
    const timer = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose(false)
    window.addEventListener('keydown', onKey)
    return () => { window.clearInterval(timer); window.removeEventListener('keydown', onKey) }
  }, [onClose])

  const info = getSymbol(symbol)
  return (
    <>
      <div className="sheet-backdrop" onClick={() => onClose(false)} />
      <div className="guard glass glass-strong" role="alertdialog" aria-modal="true" aria-labelledby="guard-title" aria-describedby="guard-body">
        <div className="guard-head">
          <span className="guard-icon" aria-hidden="true"><Icon name="info" size={22} /></span>
          <div>
            <h2 id="guard-title">{t('guard.title')}</h2>
            <p className="muted small">{info?.name ?? displayTicker(symbol)} · {displayTicker(symbol)}</p>
          </div>
        </div>
        <div id="guard-body">
          {note?.thesis ? (
            <>
              <p className="small">{t('guard.intro')}</p>
              <blockquote className="guard-quote">« {note.thesis} »</blockquote>
              <p className="muted small">
                {note.target ? `${t('guard.target', { target: formatMoney(note.target, info?.currency === 'GBX' ? null : info?.currency) })} · ` : ''}
                {t('guard.written', { date: new Date(note.updated_at).toLocaleDateString(intl) })}
              </p>
            </>
          ) : (
            <>
              <p className="small">{t('guard.noThesis')}</p>
              <ul className="guard-questions">
                <li>{t('guard.q1')}</li>
                <li>{t('guard.q2')}</li>
                <li>{t('guard.q3')}</li>
              </ul>
            </>
          )}
        </div>
        <div className="actions guard-actions">
          <button ref={keepRef} className="btn btn-primary" onClick={() => onClose(false)}>{t('guard.keep')}</button>
          <button className="btn" disabled={left > 0} onClick={() => onClose(true)}>
            {left > 0 ? t('guard.wait', { s: left }) : t('guard.confirm')}
          </button>
        </div>
      </div>
    </>
  )
}

export const useThesisGuard = () => useContext(Ctx)
