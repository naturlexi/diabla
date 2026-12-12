import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { normalizeLang, roleLabel, t } from '../lib/i18n'
import {
  DEFAULT_SCORING_CONFIG,
  fetchStaffLeaderboard,
  fetchVenue,
  type LeaderboardEntry,
  type ScoringConfig
} from '../lib/supabase'

const RANGE_OPTIONS = [7, 30, 90] as const

function sinceISO(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d.toISOString()
}

const MEDALS = ['🥇', '🥈', '🥉']

export default function Leaderboard() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)

  const [range, setRange] = useState<number>(30)
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [scoring, setScoring] = useState<ScoringConfig>(DEFAULT_SCORING_CONFIG)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!profile) return
    setLoading(true)
    setError(null)
    fetchVenue(profile.venue_id)
      .then((venue) => {
        const config = venue?.scoring_config ?? DEFAULT_SCORING_CONFIG
        setScoring(config)
        return fetchStaffLeaderboard(profile.venue_id, sinceISO(range), config)
      })
      .then(setEntries)
      .catch((err) => setError(err instanceof Error ? err.message : t(lang, 'leaderboard.loadError')))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.venue_id, range])

  const maxPoints = useMemo(() => Math.max(1, ...entries.map((e) => Math.abs(e.points))), [entries])
  const myProfileId = profile?.id

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">{t(lang, 'leaderboard.title')}</h1>
          <Link to="/dashboard" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Link to="/hilfe#leaderboard" aria-label={t(lang, 'nav.hilfe')} title={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
        </div>
      </header>

      <p className="text-sm text-diabla-muted">{t(lang, 'leaderboard.hint')}</p>

      <div className="mt-3 flex gap-2">
        {RANGE_OPTIONS.map((days) => (
          <button
            key={days}
            type="button"
            onClick={() => setRange(days)}
            className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold ${
              range === days ? 'border-diabla-gold bg-diabla-gold/10 text-diabla-gold' : 'border-diabla-outline text-diabla-muted'
            }`}
          >
            {t(lang, 'analytics.rangeDays', { days: String(days) })}
          </button>
        ))}
      </div>

      {error && <p className="mt-3 text-sm text-diabla-red">{error}</p>}
      {loading && <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>}

      {!loading && entries.length === 0 && (
        <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'leaderboard.empty')}</p>
      )}

      <ul className="mt-4 space-y-2">
        {entries.map((e, i) => (
          <li
            key={e.profile_id}
            className={`flex items-center gap-3 rounded-xl border p-3 ${
              e.profile_id === myProfileId ? 'border-diabla-gold/60 bg-diabla-gold/5' : 'border-diabla-outline/40'
            }`}
          >
            <div className="w-7 shrink-0 text-center text-lg">{MEDALS[i] ?? `#${i + 1}`}</div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-sm font-medium">
                {e.name}
                {e.profile_id === myProfileId && (
                  <span className="rounded-full border border-diabla-gold/50 px-1.5 py-0.5 text-[10px] font-semibold text-diabla-gold">
                    {t(lang, 'leaderboard.youBadge')}
                  </span>
                )}
              </div>
              <div className="text-xs text-diabla-muted">
                {roleLabel(e.role, lang)} · {t(lang, 'leaderboard.ratingCount', { count: String(e.ratingCount) })}
                {e.superCount > 0 && <> · 😇×{e.superCount}</>}
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-diabla-outline/20">
                <div
                  className={`h-full rounded-full ${e.points >= 0 ? 'bg-diabla-gold' : 'bg-diabla-red'}`}
                  style={{ width: `${Math.min(100, (Math.abs(e.points) / maxPoints) * 100)}%` }}
                />
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div className="text-sm font-bold">{e.points > 0 ? `+${e.points}` : e.points}</div>
              <div className="text-[10px] text-diabla-muted">{t(lang, 'leaderboard.pointsLabel')}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
