import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  DEFAULT_SCORING_CONFIG,
  fetchRatingsSince,
  fetchStaffLeaderboard,
  fetchVenue,
  type LeaderboardEntry,
  type RatingSummaryItem,
  type ScoringConfig
} from '../lib/supabase'
import { normalizeLang, t, type Lang } from '../lib/i18n'

const LOCALE_BY_LANG = { de: 'de-DE', en: 'en-US', es: 'es-PA' } as const

// Feste Referenzdaten einer Woche (2024-01-01 war ein Montag), nur um per Intl.DateTimeFormat
// sprachgerechte Wochentagskürzel zu bekommen, ohne sie selbst in 3 Sprachen pflegen zu müssen.
const WEEKDAY_REF_DATES = ['2024-01-01', '2024-01-02', '2024-01-03', '2024-01-04', '2024-01-05', '2024-01-06', '2024-01-07']
// Spaltenreihenfolge Montag..Sonntag; Wert = JS-Date.getDay() (0=So..6=Sa) der jeweiligen Spalte.
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0]
const HOUR_BUCKETS = [0, 3, 6, 9, 12, 15, 18, 21]

function weekdayLabel(columnIndex: number, lang: Lang): string {
  return new Date(`${WEEKDAY_REF_DATES[columnIndex]}T12:00:00`).toLocaleDateString(LOCALE_BY_LANG[lang], { weekday: 'short' })
}

function categoryLabelOf(s: { label_de: string; label_en: string; label_es: string }, lang: Lang) {
  if (lang === 'en') return s.label_en
  if (lang === 'es') return s.label_es
  return s.label_de
}

interface HeatCell {
  count: number
  moodSum: number
}

interface CategoryStat {
  label: string
  problemCount: number
  superCount: number
}

const RANGE_OPTIONS = [7, 30, 90] as const

export default function Analytics() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const isAdmin = profile?.role === 'manager' || profile?.role === 'inhaber'

  const [rangeDays, setRangeDays] = useState<(typeof RANGE_OPTIONS)[number]>(30)
  const [entries, setEntries] = useState<RatingSummaryItem[]>([])
  const [calibration, setCalibration] = useState<LeaderboardEntry[]>([])
  const [scoring, setScoring] = useState<ScoringConfig>(DEFAULT_SCORING_CONFIG)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!profile || !isAdmin) return
    setLoading(true)
    setError(null)
    const sinceISO = new Date(Date.now() - rangeDays * 24 * 60 * 60 * 1000).toISOString()
    fetchVenue(profile.venue_id)
      .then((venue) => {
        const config = venue?.scoring_config ?? DEFAULT_SCORING_CONFIG
        setScoring(config)
        return Promise.all([fetchRatingsSince(profile.venue_id, sinceISO), fetchStaffLeaderboard(profile.venue_id, sinceISO, config)])
      })
      .then(([ratings, leaderboard]) => {
        setEntries(ratings)
        setCalibration(leaderboard)
      })
      .catch((err) => setError(err instanceof Error ? err.message : t(lang, 'analytics.loadError')))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.venue_id, isAdmin, rangeDays])

  // Mindest-Stichprobe, bevor jemand als "Ausreißer" markiert wird – sonst würde eine einzelne
  // frühe Problemgast-Bewertung sofort einen Mitarbeiter mit erst 1-2 Bewertungen stigmatisieren.
  const MIN_SAMPLE_FOR_OUTLIER = 5
  const OUTLIER_FACTOR = 1.5

  const { calibrationRows, teamAvgRate } = useMemo(() => {
    const withRate = calibration
      .filter((c) => c.ratingCount > 0)
      .map((c) => ({ ...c, flaggedRate: (c.problemCount + c.superCount) / c.ratingCount }))
    const totalRatings = withRate.reduce((sum, c) => sum + c.ratingCount, 0)
    const totalFlagged = withRate.reduce((sum, c) => sum + c.problemCount + c.superCount, 0)
    const avg = totalRatings > 0 ? totalFlagged / totalRatings : 0
    const rows = withRate
      .map((c) => ({ ...c, isOutlier: c.ratingCount >= MIN_SAMPLE_FOR_OUTLIER && avg > 0 && c.flaggedRate > avg * OUTLIER_FACTOR }))
      .sort((a, b) => b.flaggedRate - a.flaggedRate)
    return { calibrationRows: rows, teamAvgRate: avg }
  }, [calibration])

  const { grid, maxCount, maxAbsMood } = useMemo(() => {
    const g: HeatCell[][] = Array.from({ length: 7 }, () => Array.from({ length: HOUR_BUCKETS.length }, () => ({ count: 0, moodSum: 0 })))
    for (const rating of entries) {
      const d = new Date(rating.created_at)
      const col = WEEKDAY_ORDER.indexOf(d.getDay())
      const row = Math.floor(d.getHours() / 3)
      for (const s of rating.scores) {
        const signed = s.polarity === 'engel' ? s.magnitude : -s.magnitude
        g[col][row].count += 1
        g[col][row].moodSum += signed
      }
    }
    let mc = 0
    let mm = 0.0001
    for (const col of g) {
      for (const cell of col) {
        mc = Math.max(mc, cell.count)
        if (cell.count > 0) mm = Math.max(mm, Math.abs(cell.moodSum / cell.count))
      }
    }
    return { grid: g, maxCount: mc, maxAbsMood: mm }
  }, [entries])

  const categoryStats = useMemo(() => {
    const byLabel = new Map<string, CategoryStat>()
    for (const rating of entries) {
      for (const s of rating.scores) {
        const label = categoryLabelOf(s, lang)
        const stat = byLabel.get(label) ?? { label, problemCount: 0, superCount: 0 }
        if (s.polarity === 'teufel' && s.magnitude >= scoring.problem_magnitude) stat.problemCount += 1
        if (s.polarity === 'engel' && s.magnitude >= scoring.super_magnitude) stat.superCount += 1
        byLabel.set(label, stat)
      }
    }
    return [...byLabel.values()]
      .filter((s) => s.problemCount > 0 || s.superCount > 0)
      .sort((a, b) => b.problemCount - a.problemCount || b.superCount - a.superCount)
      .slice(0, 8)
  }, [entries, lang, scoring])

  const maxCategoryCount = Math.max(1, ...categoryStats.map((s) => Math.max(s.problemCount, s.superCount)))

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md p-5">
        <header className="flex items-center justify-between py-3">
          <h1 className="text-lg font-semibold">{t(lang, 'analytics.title')}</h1>
          <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </header>
        <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'categories.noAccess')}</p>
      </div>
    )
  }

  /** Rotgold-Skala: negative Stimmung -> Rot, positive -> Gold, Deckkraft nach Rating-Volumen der Zelle. */
  function cellStyle(cell: HeatCell): { backgroundColor: string } {
    if (cell.count === 0) return { backgroundColor: 'transparent' }
    const mood = cell.moodSum / cell.count
    const intensity = Math.min(1, Math.abs(mood) / maxAbsMood)
    const alpha = 0.15 + 0.65 * Math.min(1, cell.count / maxCount)
    const color = mood >= 0 ? `212, 175, 55` : `140, 15, 38` // diabla-gold / diabla-red als RGB
    return { backgroundColor: `rgba(${color}, ${alpha * (0.3 + 0.7 * intensity)})` }
  }

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">{t(lang, 'analytics.title')}</h1>
          <Link to="/admin" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Link to="/hilfe#analytics" aria-label={t(lang, 'nav.hilfe')} title={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
        </div>
      </header>

      <div className="mt-2 flex gap-2">
        {RANGE_OPTIONS.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setRangeDays(d)}
            className={`rounded-full border px-3 py-1 text-xs ${rangeDays === d ? 'border-diabla-gold text-diabla-gold' : 'border-diabla-outline text-diabla-muted'}`}
          >
            {t(lang, 'analytics.rangeDays', { days: String(d) })}
          </button>
        ))}
      </div>

      {error && <p className="mt-3 text-sm text-diabla-red">{error}</p>}
      {loading && <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>}

      {!loading && !error && (
        <>
          <section className="mt-5">
            <h2 className="mb-1 text-sm font-semibold">{t(lang, 'analytics.heatmapTitle')}</h2>
            <p className="mb-2 text-xs text-diabla-muted">{t(lang, 'analytics.heatmapHint')}</p>
            {entries.length === 0 ? (
              <p className="text-sm text-diabla-muted">{t(lang, 'analytics.empty')}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-separate" style={{ borderSpacing: 2 }}>
                  <thead>
                    <tr>
                      <th className="w-8" />
                      {WEEKDAY_ORDER.map((_, col) => (
                        <th key={col} className="pb-1 text-[10px] font-normal text-diabla-muted">
                          {weekdayLabel(col, lang)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {HOUR_BUCKETS.map((hourStart, row) => (
                      <tr key={row}>
                        <td className="pr-1 text-right text-[10px] text-diabla-muted">{String(hourStart).padStart(2, '0')}h</td>
                        {grid.map((col, colIdx) => {
                          const cell = col[row]
                          return (
                            <td key={colIdx}>
                              <div
                                title={cell.count > 0 ? `${cell.count}× · Ø ${(cell.moodSum / cell.count).toFixed(1)}` : undefined}
                                className="h-6 w-full rounded border border-diabla-outline/20"
                                style={cellStyle(cell)}
                              />
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="mt-2 flex items-center gap-3 text-[10px] text-diabla-muted">
              <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded" style={{ backgroundColor: 'rgba(140,15,38,0.7)' }} /> {t(lang, 'analytics.legendBad')}</span>
              <span className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded" style={{ backgroundColor: 'rgba(212,175,55,0.7)' }} /> {t(lang, 'analytics.legendGood')}</span>
              <span>{t(lang, 'analytics.legendOpacity')}</span>
            </div>
          </section>

          <section className="mt-6">
            <h2 className="mb-1 text-sm font-semibold">{t(lang, 'analytics.categoriesTitle')}</h2>
            <p className="mb-2 text-xs text-diabla-muted">{t(lang, 'analytics.categoriesHint')}</p>
            {categoryStats.length === 0 ? (
              <p className="text-sm text-diabla-muted">{t(lang, 'analytics.empty')}</p>
            ) : (
              <ul className="space-y-2">
                {categoryStats.map((s) => (
                  <li key={s.label} className="rounded-lg border border-diabla-outline/30 p-2">
                    <div className="mb-1 text-xs font-medium">{s.label}</div>
                    <div className="flex items-center gap-1 text-[10px] text-diabla-muted">
                      <span className="w-8">😈 {s.problemCount}</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-diabla-outline/20">
                        <div className="h-2 rounded-full bg-diabla-red" style={{ width: `${(s.problemCount / maxCategoryCount) * 100}%` }} />
                      </div>
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[10px] text-diabla-muted">
                      <span className="w-8">😇 {s.superCount}</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-diabla-outline/20">
                        <div className="h-2 rounded-full bg-diabla-gold" style={{ width: `${(s.superCount / maxCategoryCount) * 100}%` }} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="mt-6">
            <h2 className="mb-1 text-sm font-semibold">{t(lang, 'analytics.calibrationTitle')}</h2>
            <p className="mb-2 text-xs text-diabla-muted">{t(lang, 'analytics.calibrationHint')}</p>
            {calibrationRows.length === 0 ? (
              <p className="text-sm text-diabla-muted">{t(lang, 'analytics.empty')}</p>
            ) : (
              <>
                <p className="mb-2 text-xs text-diabla-muted">
                  {t(lang, 'analytics.calibrationTeamAvg', { rate: (teamAvgRate * 100).toFixed(0) })}
                </p>
                <ul className="space-y-2">
                  {calibrationRows.map((row) => (
                    <li key={row.profile_id} className="rounded-lg border border-diabla-outline/30 p-2">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium">
                          {row.isOutlier && (
                            <span title={t(lang, 'analytics.calibrationOutlierHint')} className="mr-1">⚠️</span>
                          )}
                          {row.name}
                        </span>
                        <span className="text-diabla-muted">
                          {(row.flaggedRate * 100).toFixed(0)}% · {t(lang, 'leaderboard.ratingCount', { count: String(row.ratingCount) })}
                        </span>
                      </div>
                      <div className="relative h-2 overflow-hidden rounded-full bg-diabla-outline/20">
                        <div
                          className={`h-2 rounded-full ${row.isOutlier ? 'bg-diabla-red' : 'bg-diabla-gold'}`}
                          style={{ width: `${Math.min(100, row.flaggedRate * 100)}%` }}
                        />
                        {teamAvgRate > 0 && (
                          <div
                            title={t(lang, 'analytics.calibrationTeamAvg', { rate: (teamAvgRate * 100).toFixed(0) })}
                            className="absolute top-0 h-2 w-0.5 bg-diabla-ivory/70"
                            style={{ left: `${Math.min(100, teamAvgRate * 100)}%` }}
                          />
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </>
      )}
    </div>
  )
}
