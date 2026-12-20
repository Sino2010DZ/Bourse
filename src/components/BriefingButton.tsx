import { useEffect, useState } from 'react'
import { useI18n, type MessageKey } from '../i18n'
import { useData } from '../context/DataContext'
import { useQuotes } from '../lib/useQuotes'
import { useFxChf } from '../lib/fx'
import { allocation, portfolioChf } from '../lib/allocation'
import { buildBriefing } from '../lib/briefing'
import { EXCHANGES, exchangeStatus } from '../lib/worldClock'
import { displayTicker, getSymbol } from '../lib/symbols'
import { dueNotes } from '../lib/journal'
import { Icon } from './Icon'

// Choisit une voix dans la bonne langue ; en anglais, de préférence britannique.
function pickVoice(lang: 'fr' | 'en'): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices()
  const prefs = lang === 'fr' ? ['fr-CH', 'fr-FR', 'fr'] : ['en-GB', 'en-US', 'en']
  for (const p of prefs) {
    const v = voices.find((x) => x.lang.replace('_', '-').startsWith(p))
    if (v) return v
  }
  return undefined
}

export function BriefingButton() {
  const { t, lang } = useI18n()
  const { positions, watchlist, alerts, notes } = useData()
  const fx = useFxChf(positions.some((p) => p.currency !== 'CHF'))
  const { quotes } = useQuotes(positions.map((p) => p.symbol))
  const [speaking, setSpeaking] = useState(false)
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => () => { if (supported) window.speechSynthesis.cancel() }, [supported])
  if (!supported) return null

  const speak = () => {
    const synth = window.speechSynthesis
    if (speaking) { synth.cancel(); setSpeaking(false); return }
    const now = new Date()
    const statuses = EXCHANGES.map((ex) => exchangeStatus(ex, now))
    const open = statuses.filter((s) => s.isOpen)
    const next = statuses.filter((s) => !s.isOpen).sort((a, b) => a.nextChange - b.nextChange)[0]
    const city = (id: string) => t(`clock.cities.${id}` as MessageKey)
    const pf = portfolioChf(positions, quotes, fx)
    const top = allocation(positions, quotes, fx).slices[0]
    const l = lang === 'fr' ? 'fr' : 'en'
    const text = buildBriefing({
      lang: l, now,
      openMarkets: open.map((s) => city(s.exchange.id)),
      nextOpening: next ? { city: city(next.exchange.id), inMinutes: (next.nextChange - now.getTime()) / 60_000 } : null,
      positions: positions.length,
      valueChf: positions.length && pf.complete ? pf.value : null,
      atCost: !pf.live,
      largest: top?.symbol ? { name: getSymbol(top.symbol)?.name ?? displayTicker(top.symbol), share: top.share } : null,
      activeAlerts: alerts.filter((a) => a.active).length,
      dueReviews: dueNotes(Object.values(notes)).length,
      favorites: watchlist.length,
    })
    const u = new SpeechSynthesisUtterance(text)
    u.lang = l === 'fr' ? 'fr-CH' : 'en-GB'
    const voice = pickVoice(l)
    if (voice) u.voice = voice
    u.rate = 1.02
    u.pitch = 0.95
    u.onend = () => setSpeaking(false)
    u.onerror = () => setSpeaking(false)
    synth.cancel()
    synth.speak(u)
    setSpeaking(true)
  }

  return (
    <button type="button" className={`btn btn-sm briefing-btn ${speaking ? 'speaking' : ''}`} onClick={speak} aria-pressed={speaking}>
      <Icon name={speaking ? 'stop' : 'speaker'} size={16} /> {speaking ? t('briefing.stop') : t('briefing.listen')}
      {speaking && <span className="eq" aria-hidden="true"><i /><i /><i /></span>}
    </button>
  )
}
