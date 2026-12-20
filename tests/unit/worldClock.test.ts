import { describe, expect, it } from 'vitest'
import { EXCHANGES, exchangeStatus, formatDuration, openNow, sessionOn, tzOffset, viewerMinutes } from '../../src/lib/worldClock'

const ex = (id: string) => EXCHANGES.find((e) => e.id === id)!

describe('horloge mondiale des bourses', () => {
  it('connaît les décalages horaires, heure d’été comprise', () => {
    expect(tzOffset(new Date('2026-12-15T12:00:00Z'), 'Europe/Zurich')).toBe(60)
    expect(tzOffset(new Date('2026-07-15T12:00:00Z'), 'Europe/Zurich')).toBe(120)
    expect(tzOffset(new Date('2026-12-15T12:00:00Z'), 'America/New_York')).toBe(-300)
    expect(tzOffset(new Date('2026-12-15T12:00:00Z'), 'Australia/Sydney')).toBe(660)
  })
  it('calcule la séance du jour en UTC', () => {
    const s = sessionOn(ex('six'), new Date('2026-12-15T12:00:00Z'))!
    expect(new Date(s.start).toISOString()).toBe('2026-12-15T08:00:00.000Z') // 09:00 à Zurich
    expect(new Date(s.end).toISOString()).toBe('2026-12-15T16:30:00.000Z') // 17:30
    const ny = sessionOn(ex('nyse'), new Date('2026-07-15T15:00:00Z'))!
    expect(new Date(ny.start).toISOString()).toBe('2026-07-15T13:30:00.000Z') // 09:30 heure d’été
  })
  it('fermé le week-end', () => {
    expect(sessionOn(ex('six'), new Date('2026-12-19T12:00:00Z'))).toBeNull()
  })
  it('ouvert / fermé et prochain changement', () => {
    const open = exchangeStatus(ex('six'), new Date('2026-12-15T10:00:00Z'))
    expect(open.isOpen).toBe(true)
    expect(new Date(open.nextChange).toISOString()).toBe('2026-12-15T16:30:00.000Z')
    // Samedi : prochaine ouverture lundi 09:00 à Zurich
    const sat = exchangeStatus(ex('six'), new Date('2026-12-19T12:00:00Z'))
    expect(sat.isOpen).toBe(false)
    expect(new Date(sat.nextChange).toISOString()).toBe('2026-12-21T08:00:00.000Z')
  })
  it('chevauchement Europe / New York un mardi à 15 h 00 UTC', () => {
    const ids = openNow(new Date('2026-12-15T15:00:00Z')).map((e) => e.id).sort()
    expect(ids).toEqual(['lse', 'nyse', 'six', 'xetra'])
  })
  it('heure dans le fuseau de l’utilisateur', () => {
    expect(viewerMinutes(Date.parse('2026-12-15T08:00:00Z'), 'Europe/Zurich')).toBe(9 * 60)
  })
  it('durées lisibles', () => {
    expect(formatDuration(90 * 60_000, 'fr')).toBe('1 h 30')
    expect(formatDuration(5 * 60_000, 'fr')).toBe('5 min')
    expect(formatDuration(50 * 3600_000, 'en')).toBe('2d 2h')
  })
})
