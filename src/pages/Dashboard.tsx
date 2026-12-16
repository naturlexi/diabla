import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Diablito from '../components/icons/Diablito'
import Engelchen from '../components/icons/Engelchen'
import { useAuth } from '../context/AuthContext'
import { normalizeLang, t } from '../lib/i18n'
import {
  computeRatingFlag,
  DEFAULT_FEATURES,
  DEFAULT_SCORING_CONFIG,
  fetchGuestOfTheMonth,
  fetchRatingsSince,
  fetchVenue,
  topFlagCategoryLabel,
  type FeatureFlags,
  type GuestOfMonth,
  type RatingSummaryItem,
  type ScoringConfig
} from '../lib/supabase'

function startOfTodayISO(): string {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

function startOfMonthISO(): string {
  const d = new Date()
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

/** Signierter Durchschnitt über alle Scores des Tages: Engelchen zählt positiv, Teufel negativ. */
function averageMood(ratings: RatingSummaryItem[]): number | null {
  const signed = ratings.flatMap((r) => r.scores.map((s) => (s.polarity === 'engel' ? s.magnitude : -s.magnitude)))
  if (!signed.length) return null
  return signed.reduce((a, b) => a + b, 0) / signed.length
}

export default function Dashboard() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [ratingsToday, setRatingsToday] = useState<RatingSummaryItem[]>([])
  const [scoring, setScoring] = useState<ScoringConfig>(DEFAULT_SCORING_CONFIG)
  const [features, setFeatures] = useState<FeatureFlags>(DEFAULT_FEATURES)
  const [guestOfMonth, setGuestOfMonth] = useState<GuestOfMonth | null>(null)

  useEffect(() => {
    if (!profile) return
    setLoading(true)
    setError(null)
    fetchVenue(profile.venue_id)
      .then((venue) => {
        const venueScoring = venue?.scoring_config ?? DEFAULT_SCORING_CONFIG
        const venueFeatures = venue?.features ?? DEFAULT_FEATURES
        return Promise.all([
          fetchRatingsSince(profile.venue_id, startOfTodayISO()),
          fetchGuestOfTheMonth(profile.venue_id, startOfMonthISO())
        ]).then(([ratings, gom]) => ({ ratings, gom, venueScoring, venueFeatures }))
      })
      .then(({ ratings, gom, venueScoring, venueFeatures }) => {
        setRatingsToday(ratings)
        setGuestOfMonth(gom)
        setScoring(venueScoring)
        setFeatures(venueFeatures)
      })
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.venue_id])

  const mood = averageMood(ratingsToday)
  const moodDisplay = mood == null ? '—' : `${mood > 0 ? '+' : ''}${mood.toFixed(1)}`

  const problemFlags = ratingsToday
    .map((r) => ({ rating: r, flag: computeRatingFlag(r.scores, scoring) }))
    .filter((x) => x.flag === 'problem')
    .slice(0, 6)

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">Dashboard</h1>
          <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'nav.verlauf')}</Link>
        </div>
        {features.leaderboard && (
          <div className="mt-2 flex items-center gap-2">
            <Link to="/leaderboard" aria-label={t(lang, 'leaderboard.title')} title={t(lang, 'leaderboard.title')} className="rounded-full border border-diabla-outline px-2.5 py-1">
              🏆
            </Link>
          </div>
        )}
      </header>

      {error && <p className="mt-2 text-sm text-diabla-red">{error}</p>}

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-diabla-outline/40 p-3 text-center">
          <div className="flex items-center justify-center gap-1 text-xs text-diabla-muted">
            <Diablito size={14} /> {t(lang, 'dashboard.avgMood')}
          </div>
          <div className="mt-1 text-xl font-semibold">{loading ? '…' : moodDisplay}</div>
        </div>
        <div className="rounded-xl border border-diabla-outline/40 p-3 text-center">
          <div className="text-xs text-diabla-muted">{t(lang, 'dashboard.ratingsToday')}</div>
          <div className="mt-1 text-xl font-semibold">{loading ? '…' : ratingsToday.length}</div>
        </div>
        <div className="rounded-xl border border-diabla-outline/40 p-3 text-center">
          <div className="text-xs text-diabla-muted">{t(lang, 'dashboard.openFlags')}</div>
          <div className="mt-1 text-xl font-semibold">{loading ? '…' : problemFlags.length}</div>
        </div>
      </div>

      {!loading && guestOfMonth && (
        <div className="mt-4 flex items-center gap-4 rounded-2xl border border-diabla-gold/35 bg-gradient-to-br from-diabla-gold/10 to-diabla-red/5 p-4">
          <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-diabla-gold">
            <Engelchen size={22} filled color="#141212" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-bold">{t(lang, 'dashboard.guestOfMonth', { name: guestOfMonth.name })}</div>
            <div className="mt-0.5 text-xs text-diabla-muted">
              {t(lang, 'dashboard.guestOfMonthSub', { avg: guestOfMonth.avg_engel.toFixed(1), visits: String(guestOfMonth.visits) })}
            </div>
          </div>
        </div>
      )}
      {!loading && !guestOfMonth && (
        <p className="mt-4 text-xs text-diabla-muted">{t(lang, 'dashboard.noGuestOfMonth')}</p>
      )}

      <h2 className="mt-5 text-sm font-semibold text-diabla-muted">{t(lang, 'dashboard.openFlagsTitle')}</h2>
      {loading ? (
        <p className="mt-2 text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>
      ) : problemFlags.length === 0 ? (
        <p className="mt-2 text-sm text-diabla-muted">{t(lang, 'dashboard.openFlagsEmpty')}</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {problemFlags.map(({ rating, flag }) => (
            <li key={rating.id} className="rounded-xl border border-diabla-outline/40 p-3 text-sm">
              {rating.table_ref ?? '—'} — {topFlagCategoryLabel(rating.scores, flag, lang) ?? ''}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
