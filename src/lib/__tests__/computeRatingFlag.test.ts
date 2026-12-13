import { describe, expect, it } from 'vitest'
import { computeRatingFlag, DEFAULT_SCORING_CONFIG, type ScoringConfig } from '../supabase'

const config: ScoringConfig = DEFAULT_SCORING_CONFIG // problem/super ab magnitude 4, min 1 Kategorie

describe('computeRatingFlag', () => {
  it('gibt null zurück, wenn keine Kategorie den Schwellwert erreicht', () => {
    const scores = [
      { polarity: 'teufel' as const, magnitude: 2 },
      { polarity: 'engel' as const, magnitude: 1 }
    ]
    expect(computeRatingFlag(scores, config)).toBeNull()
  })

  it('markiert "problem" ab einer Teufel-Kategorie auf/über der Schwelle', () => {
    const scores = [{ polarity: 'teufel' as const, magnitude: 4 }]
    expect(computeRatingFlag(scores, config)).toBe('problem')
  })

  it('markiert "super" ab einer Engel-Kategorie auf/über der Schwelle', () => {
    const scores = [{ polarity: 'engel' as const, magnitude: 5 }]
    expect(computeRatingFlag(scores, config)).toBe('super')
  })

  it('bleibt unflagged knapp unter der Schwelle (magnitude 3 bei Schwelle 4)', () => {
    const scores = [{ polarity: 'teufel' as const, magnitude: 3 }]
    expect(computeRatingFlag(scores, config)).toBeNull()
  })

  it('bricht ein Gleichstand problem vs. super zugunsten von "problem"', () => {
    // je 1 Treffer auf beiden Seiten -> problemCount (1) >= superCount (1) -> 'problem' gewinnt
    const scores = [
      { polarity: 'teufel' as const, magnitude: 4 },
      { polarity: 'engel' as const, magnitude: 4 }
    ]
    expect(computeRatingFlag(scores, config)).toBe('problem')
  })

  it('gewichtet nach Anzahl der Treffer, wenn mehr Super- als Problem-Kategorien zutreffen', () => {
    const scores = [
      { polarity: 'teufel' as const, magnitude: 4 },
      { polarity: 'engel' as const, magnitude: 4 },
      { polarity: 'engel' as const, magnitude: 5 }
    ]
    expect(computeRatingFlag(scores, config)).toBe('super')
  })

  it('respektiert eine höhere min_categories-Schwelle aus einer individuellen Venue-Config', () => {
    const strict: ScoringConfig = { ...config, problem_min_categories: 2 }
    const onlyOneHit = [{ polarity: 'teufel' as const, magnitude: 5 }]
    expect(computeRatingFlag(onlyOneHit, strict)).toBeNull()

    const twoHits = [
      { polarity: 'teufel' as const, magnitude: 5 },
      { polarity: 'teufel' as const, magnitude: 4 }
    ]
    expect(computeRatingFlag(twoHits, strict)).toBe('problem')
  })

  it('kommt mit einer leeren Bewertung (keine Kategorien) klar', () => {
    expect(computeRatingFlag([], config)).toBeNull()
  })
})
