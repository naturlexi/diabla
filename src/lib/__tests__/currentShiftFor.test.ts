import { describe, expect, it } from 'vitest'
import { currentShiftFor, type VenueShift } from '../supabase'

function shift(partial: Partial<VenueShift> & Pick<VenueShift, 'name' | 'start_time' | 'end_time'>): VenueShift {
  return {
    id: partial.name,
    venue_id: 'venue-1',
    sort_order: 0,
    is_active: true,
    ...partial
  }
}

// now() an einem festen lokalen Datum mit nur Uhrzeit relevant
const at = (h: number, m: number) => new Date(2026, 0, 1, h, m, 0)

describe('currentShiftFor', () => {
  it('gibt null zurück, wenn keine Schichten konfiguriert sind', () => {
    expect(currentShiftFor([], at(12, 0))).toBeNull()
  })

  it('findet eine normale Schicht innerhalb desselben Tages', () => {
    const mittag = shift({ name: 'Mittag', start_time: '11:00', end_time: '15:00' })
    expect(currentShiftFor([mittag], at(12, 30))?.name).toBe('Mittag')
    expect(currentShiftFor([mittag], at(10, 59))).toBeNull()
    expect(currentShiftFor([mittag], at(15, 0))).toBeNull() // Ende ist exklusiv
  })

  it('Start ist inklusiv', () => {
    const mittag = shift({ name: 'Mittag', start_time: '11:00', end_time: '15:00' })
    expect(currentShiftFor([mittag], at(11, 0))?.name).toBe('Mittag')
  })

  it('erkennt eine über Mitternacht gehende Schicht (z. B. 18:00–02:00)', () => {
    const nacht = shift({ name: 'Nacht', start_time: '18:00', end_time: '02:00' })
    expect(currentShiftFor([nacht], at(23, 30))?.name).toBe('Nacht')
    expect(currentShiftFor([nacht], at(1, 30))?.name).toBe('Nacht')
    expect(currentShiftFor([nacht], at(0, 0))?.name).toBe('Nacht')
    expect(currentShiftFor([nacht], at(10, 0))).toBeNull()
    expect(currentShiftFor([nacht], at(2, 0))).toBeNull() // Ende exklusiv, auch über Mitternacht
  })

  it('gibt bei mehreren passenden Schichten die erste in der übergebenen Reihenfolge zurück', () => {
    const a = shift({ name: 'A', start_time: '09:00', end_time: '18:00' })
    const b = shift({ name: 'B', start_time: '10:00', end_time: '14:00' })
    expect(currentShiftFor([a, b], at(12, 0))?.name).toBe('A')
    expect(currentShiftFor([b, a], at(12, 0))?.name).toBe('B')
  })

  it('überspringt inaktive/nicht passende Schichten und findet die passende danach', () => {
    const morgen = shift({ name: 'Morgen', start_time: '06:00', end_time: '10:00' })
    const abend = shift({ name: 'Abend', start_time: '18:00', end_time: '23:00' })
    expect(currentShiftFor([morgen, abend], at(20, 0))?.name).toBe('Abend')
  })
})
