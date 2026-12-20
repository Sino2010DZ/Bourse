import { describe, expect, it } from 'vitest'
import { buildBriefing, type BriefingInput } from '../../src/lib/briefing'
import { project } from '../../src/lib/projection'
import { dueNotes } from '../../src/lib/journal'

const base: BriefingInput = {
  lang: 'fr', now: new Date('2026-12-15T09:05:00Z'), timeZone: 'Europe/Zurich',
  openMarkets: ['Zurich', 'Francfort', 'Londres'], nextOpening: null,
  positions: 3, valueChf: 5824.57, atCost: true, largest: { name: 'Nestlé', share: 0.29 },
  activeAlerts: 1, dueReviews: 2, favorites: 5,
}

describe('briefing vocal', () => {
  it('en français, avec les marchés ouverts et le portefeuille', () => {
    const text = buildBriefing(base)
    expect(text).toContain('Bonjour. Nous sommes mardi 15 décembre, il est 10:05.')
    expect(text).toContain('Les bourses ouvertes en ce moment sont Zurich, Francfort et Londres.')
    expect(text).toMatch(/pour une valeur de 5.825 francs au prix d’achat/)
    expect(text).toContain('Votre plus grande ligne est Nestlé, 29 pour cent.')
    expect(text).toContain('Vous avez 1 alerte active et 2 revues de thèse à faire.')
    expect(text).toMatch(/pas un conseil en investissement\.$/)
  })
  it('marchés fermés : annonce la prochaine ouverture', () => {
    const text = buildBriefing({ ...base, now: new Date('2026-12-19T20:00:00Z'), openMarkets: [], nextOpening: { city: 'Sydney', inMinutes: 190 } })
    expect(text).toContain('Bonsoir.')
    expect(text).toContain('Toutes les bourses que je surveille sont fermées. Prochaine ouverture : Sydney, dans 3 heures 10.')
  })
  it('en anglais, sans portefeuille', () => {
    const text = buildBriefing({ ...base, lang: 'en', positions: 0, valueChf: null, largest: null, activeAlerts: 0, dueReviews: 0 })
    expect(text).toContain('Good morning.')
    expect(text).toContain('You are following 5 symbols.')
    expect(text).not.toContain('You have')
  })
})

describe('revues du journal', () => {
  it('garde les revues passées ou dans les 7 jours, triées', () => {
    const today = new Date('2026-12-15T12:00:00Z')
    const notes = [{ review_at: '2026-12-30' }, { review_at: '2026-12-20' }, { review_at: '2026-12-01' }, { review_at: null }]
    expect(dueNotes(notes, today).map((n) => n.review_at)).toEqual(['2026-12-01', '2026-12-20'])
  })
})

describe('projection d’épargne', () => {
  it('sans rendement : la somme des versements', () => {
    const p = project(1000, 100, 2, 0)
    expect(p.at(-1)).toMatchObject({ year: 2, contributed: 3400 })
    expect(p.at(-1)!.value).toBeCloseTo(3400)
  })
  it('capital seul à 5 % par an pendant 10 ans', () => {
    expect(project(10_000, 0, 10, 5).at(-1)!.value).toBeCloseTo(10_000 * Math.pow(1.05, 10), 4)
  })
  it('un point par année', () => {
    expect(project(0, 50, 30, 4)).toHaveLength(31)
  })
})
