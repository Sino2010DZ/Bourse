// Briefing vocal : un résumé parlé de la situation, construit uniquement à
// partir de vos données et des horaires des bourses. Fonction pure (testée).

export interface BriefingInput {
  lang: 'fr' | 'en'
  now: Date
  timeZone?: string
  openMarkets: string[]
  nextOpening: { city: string; inMinutes: number } | null
  positions: number
  valueChf: number | null
  atCost: boolean
  largest: { name: string; share: number } | null
  activeAlerts: number
  dueReviews: number
  favorites: number
}

const join = (items: string[], and: string) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} ${and} ${items.at(-1)}`

function duration(min: number, lang: 'fr' | 'en') {
  const h = Math.floor(min / 60)
  const m = Math.round(min % 60)
  if (lang === 'fr') return h ? `${h} heure${h > 1 ? 's' : ''}${m ? ` ${m}` : ''}` : `${m} minute${m > 1 ? 's' : ''}`
  return h ? `${h} hour${h > 1 ? 's' : ''}${m ? ` ${m} minutes` : ''}` : `${m} minute${m > 1 ? 's' : ''}`
}

export function buildBriefing(i: BriefingInput): string {
  const fr = i.lang === 'fr'
  const locale = fr ? 'fr-CH' : 'en-GB'
  const opts = { timeZone: i.timeZone }
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', ...opts }).format(i.now))
  const date = i.now.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', ...opts })
  const time = i.now.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', ...opts })
  const n = (v: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(v)
  const parts: string[] = []

  parts.push(fr
    ? `${hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir'}. Nous sommes ${date}, il est ${time}.`
    : `${hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}. It is ${date}, ${time}.`)

  if (i.openMarkets.length) {
    parts.push(fr
      ? `${i.openMarkets.length === 1 ? 'La bourse ouverte en ce moment est' : 'Les bourses ouvertes en ce moment sont'} ${join(i.openMarkets, 'et')}.`
      : `${i.openMarkets.length === 1 ? 'The market open right now is' : 'Markets open right now are'} ${join(i.openMarkets, 'and')}.`)
  } else {
    parts.push(fr ? 'Toutes les bourses que je surveille sont fermées.' : 'All the markets I monitor are closed.')
  }
  if (i.nextOpening && !i.openMarkets.length) {
    parts.push(fr
      ? `Prochaine ouverture : ${i.nextOpening.city}, dans ${duration(i.nextOpening.inMinutes, 'fr')}.`
      : `Next opening: ${i.nextOpening.city}, in ${duration(i.nextOpening.inMinutes, 'en')}.`)
  }

  if (i.positions > 0 && i.valueChf !== null) {
    parts.push(fr
      ? `Votre portefeuille compte ${i.positions} position${i.positions > 1 ? 's' : ''}, pour une valeur de ${n(i.valueChf)} francs${i.atCost ? ' au prix d’achat' : ''}.`
      : `Your portfolio holds ${i.positions} position${i.positions > 1 ? 's' : ''}, worth ${n(i.valueChf)} Swiss francs${i.atCost ? ' at cost' : ''}.`)
    if (i.largest) {
      parts.push(fr
        ? `Votre plus grande ligne est ${i.largest.name}, ${n(i.largest.share * 100)} pour cent.`
        : `Your largest holding is ${i.largest.name}, at ${n(i.largest.share * 100)} percent.`)
    }
  } else {
    parts.push(fr ? `Vous suivez ${i.favorites} valeur${i.favorites > 1 ? 's' : ''}.` : `You are following ${i.favorites} symbol${i.favorites === 1 ? '' : 's'}.`)
  }

  const todo: string[] = []
  if (i.activeAlerts) todo.push(fr ? `${i.activeAlerts} alerte${i.activeAlerts > 1 ? 's' : ''} active${i.activeAlerts > 1 ? 's' : ''}` : `${i.activeAlerts} active alert${i.activeAlerts > 1 ? 's' : ''}`)
  if (i.dueReviews) todo.push(fr ? `${i.dueReviews} revue${i.dueReviews > 1 ? 's' : ''} de thèse à faire` : `${i.dueReviews} thesis review${i.dueReviews > 1 ? 's' : ''} due`)
  if (todo.length) parts.push(fr ? `Vous avez ${join(todo, 'et')}.` : `You have ${join(todo, 'and')}.`)

  parts.push(fr ? 'Ces informations ne constituent pas un conseil en investissement.' : 'This information is not investment advice.')
  return parts.join(' ')
}
