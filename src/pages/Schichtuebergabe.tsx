import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { coachingTipForScores } from '../lib/coaching'
import { normalizeLang, t, terminology } from '../lib/i18n'
import { isTtsSupported, speak, stopSpeaking } from '../lib/tts'
import {
  computeRatingFlag,
  currentShiftFor,
  DEFAULT_SCORING_CONFIG,
  DEFAULT_TERMINOLOGY,
  fetchRatingsSince,
  fetchShifts,
  fetchVenue,
  topFlagCategoryLabel,
  type RatingSummaryItem,
  type ScoringConfig,
  type TerminologyConfig
} from '../lib/supabase'

function startOfTodayISO(): string {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

export default function Schichtuebergabe() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [ratings, setRatings] = useState<RatingSummaryItem[]>([])
  const [scoring, setScoring] = useState<ScoringConfig>(DEFAULT_SCORING_CONFIG)
  const [tc, setTc] = useState<TerminologyConfig>(DEFAULT_TERMINOLOGY)
  const [scopeLabel, setScopeLabel] = useState<string>('')
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => () => stopSpeaking(), [])

  useEffect(() => {
    if (!profile) return
    setLoading(true)
    Promise.all([
      fetchVenue(profile.venue_id),
      fetchShifts(profile.venue_id),
      fetchRatingsSince(profile.venue_id, startOfTodayISO())
    ])
      .then(([venue, shifts, allRatings]) => {
        const config = venue?.scoring_config ?? DEFAULT_SCORING_CONFIG
        setScoring(config)
        const termConfig = venue?.terminology ?? DEFAULT_TERMINOLOGY
        setTc(termConfig)

        const usesShifts = venue?.uses_shifts ?? true
        const active = usesShifts ? currentShiftFor(shifts) : null

        if (active) {
          setScopeLabel(`${terminology.shiftScope(lang, termConfig)} · ${active.name}`)
          setRatings(allRatings.filter((r) => r.shift === active.name))
        } else {
          setScopeLabel(t(lang, 'schicht.scopeToday'))
          setRatings(allRatings)
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.venue_id])

  const flagged = ratings
    .map((r) => ({ rating: r, flag: computeRatingFlag(r.scores, scoring) }))
    .filter((x) => x.flag !== null)

  const problemCount = flagged.filter((x) => x.flag === 'problem').length
  const superCount = flagged.filter((x) => x.flag === 'super').length

  const highlights = flagged.slice(0, 6).map(({ rating, flag }) => ({
    icon: flag === 'problem' ? '😈' : '😇',
    text: `${rating.table_ref ?? '—'} — ${topFlagCategoryLabel(rating.scores, flag, lang) ?? ''}`,
    tip: flag === 'problem' ? coachingTipForScores(rating.scores, lang) : null
  }))

  const problemTables = flagged
    .filter((x) => x.flag === 'problem')
    .map((x) => x.rating.table_ref)
    .filter((ref): ref is string => Boolean(ref))
    .slice(0, 3)

  const summaryText =
    ratings.length === 0
      ? t(lang, 'schicht.ttsSummaryNone')
      : [
          t(lang, 'schicht.ttsSummaryBase', { count: String(ratings.length), problem: String(problemCount), dream: String(superCount) }),
          problemTables.length > 0 ? t(lang, 'schicht.ttsSummaryTables', { tables: problemTables.join(', ') }) : ''
        ]
          .filter(Boolean)
          .join(' ')

  const handleToggleSpeak = () => {
    if (speaking) {
      stopSpeaking()
      setSpeaking(false)
      return
    }
    setSpeaking(true)
    speak(summaryText, lang, () => setSpeaking(false))
  }

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <Link to="/verlauf" className="text-sm text-diabla-muted">← {t(lang, 'nav.verlauf')}</Link>
        <h1 className="mt-1 text-lg font-semibold">{t(lang, 'schicht.title')}</h1>
        <p className="text-xs text-diabla-muted">{scopeLabel}</p>
      </header>

      {error && <p className="mt-3 text-sm text-diabla-red">{error}</p>}

      {loading ? (
        <p className="mt-4 text-sm text-diabla-muted">{terminology.shiftLoading(lang, tc)}</p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-diabla-outline/40 p-3 text-center">
              <div className="text-xs text-diabla-muted">{t(lang, 'schicht.ratings')}</div>
              <div className="mt-1 text-xl font-semibold">{ratings.length}</div>
            </div>
            <div className="rounded-xl border border-diabla-red/40 bg-diabla-red/10 p-3 text-center">
              <div className="text-xs text-diabla-muted">{t(lang, 'schicht.problemGuests')}</div>
              <div className="mt-1 text-xl font-semibold">{problemCount}</div>
            </div>
            <div className="rounded-xl border border-diabla-gold/40 bg-diabla-gold/10 p-3 text-center">
              <div className="text-xs text-diabla-muted">{t(lang, 'schicht.dreamGuest')}</div>
              <div className="mt-1 text-xl font-semibold">{superCount}</div>
            </div>
          </div>

          {isTtsSupported() && (
            <button
              type="button"
              onClick={handleToggleSpeak}
              className={`mt-4 w-full rounded-xl border py-2 text-sm font-semibold ${
                speaking ? 'border-diabla-red/50 bg-diabla-red/10 text-diabla-red' : 'border-diabla-gold/50 bg-diabla-gold/10 text-diabla-gold'
              }`}
            >
              {speaking ? t(lang, 'schicht.stopReading') : t(lang, 'schicht.readAloud')}
            </button>
          )}

          <h2 className="mt-5 text-sm font-semibold text-diabla-muted">{terminology.shiftHighlightsTitle(lang, tc)}</h2>
          {ratings.length === 0 ? (
            <p className="mt-2 text-sm text-diabla-muted">{t(lang, 'schicht.noRatings')}</p>
          ) : highlights.length === 0 ? (
            <p className="mt-2 text-sm text-diabla-muted">{t(lang, 'schicht.noHighlights')}</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {highlights.map((h, i) => (
                <li key={i} className="rounded-xl border border-diabla-outline/40 p-3 text-sm">
                  <div className="flex items-center gap-2">
                    <span>{h.icon}</span>
                    <span>{h.text}</span>
                  </div>
                  {h.tip && <p className="mt-1.5 pl-6 text-xs text-diabla-muted">{h.tip}</p>}
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <Link
        to="/verlauf"
        className="mt-5 block w-full rounded-lg bg-diabla-gold py-2.5 text-center font-semibold text-diabla-bg"
      >
        {t(lang, 'schicht.confirmRead')}
      </Link>
    </div>
  )
}
