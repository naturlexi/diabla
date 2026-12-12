import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { DEFAULT_SCORING_CONFIG, fetchVenue, updateScoringConfig, type ScoringConfig } from '../lib/supabase'
import { normalizeLang, t } from '../lib/i18n'

export default function AdminKriterien() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const isAdmin = profile?.role === 'manager' || profile?.role === 'inhaber'

  const [scoring, setScoring] = useState<ScoringConfig>(DEFAULT_SCORING_CONFIG)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!profile) return
    setLoading(true)
    fetchVenue(profile.venue_id)
      .then((venue) => setScoring(venue?.scoring_config ?? DEFAULT_SCORING_CONFIG))
      .catch((err) => setError(err instanceof Error ? err.message : t(lang, 'categories.loadError')))
      .finally(() => setLoading(false))
  }, [profile?.venue_id])

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md p-5">
        <header className="flex items-center justify-between py-3">
          <h1 className="text-lg font-semibold">{t(lang, 'adminKriterien.title')}</h1>
          <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </header>
        <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'categories.noAccess')}</p>
      </div>
    )
  }

  const handleSave = async () => {
    if (!profile) return
    setSaving(true)
    setSaved(false)
    setError(null)
    try {
      await updateScoringConfig(profile.venue_id, scoring)
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">{t(lang, 'adminKriterien.title')}</h1>
          <Link to="/admin" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Link to="/hilfe#kriterien" aria-label={t(lang, 'nav.hilfe')} title={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
        </div>
      </header>

      {error && <p className="mt-2 text-sm text-diabla-red">{error}</p>}
      {loading && <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>}

      <p className="mt-1 text-xs text-diabla-muted">{t(lang, 'scoring.hint')}</p>

      <div className="mt-3 space-y-3 rounded-xl border border-diabla-red/40 bg-diabla-red/5 p-4">
        <div className="text-sm font-medium">{t(lang, 'scoring.problemHeading')}</div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-diabla-muted">{t(lang, 'scoring.magnitudeLabel')}</span>
          <select
            value={scoring.problem_magnitude}
            onChange={(e) => { setScoring((s) => ({ ...s, problem_magnitude: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 })); setSaved(false) }}
            className="rounded-lg border border-diabla-outline bg-transparent px-2 py-1"
          >
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-diabla-muted">{t(lang, 'scoring.minCategoriesLabel')}</span>
          <input
            type="number"
            min={1}
            max={10}
            value={scoring.problem_min_categories}
            onChange={(e) => { setScoring((s) => ({ ...s, problem_min_categories: Math.max(1, Number(e.target.value)) })); setSaved(false) }}
            className="w-16 rounded-lg border border-diabla-outline bg-transparent px-2 py-1"
          />
        </div>
      </div>

      <div className="mt-3 space-y-3 rounded-xl border border-diabla-gold/40 bg-diabla-gold/5 p-4">
        <div className="text-sm font-medium">{t(lang, 'scoring.superHeading')}</div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-diabla-muted">{t(lang, 'scoring.magnitudeLabel')}</span>
          <select
            value={scoring.super_magnitude}
            onChange={(e) => { setScoring((s) => ({ ...s, super_magnitude: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 })); setSaved(false) }}
            className="rounded-lg border border-diabla-outline bg-transparent px-2 py-1"
          >
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-diabla-muted">{t(lang, 'scoring.minCategoriesLabel')}</span>
          <input
            type="number"
            min={1}
            max={10}
            value={scoring.super_min_categories}
            onChange={(e) => { setScoring((s) => ({ ...s, super_min_categories: Math.max(1, Number(e.target.value)) })); setSaved(false) }}
            className="w-16 rounded-lg border border-diabla-outline bg-transparent px-2 py-1"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="mt-3 w-full rounded-lg bg-diabla-gold py-2.5 text-sm font-semibold text-diabla-bg disabled:opacity-50"
      >
        {saving ? t(lang, 'scoring.saving') : saved ? t(lang, 'scoring.saved') : t(lang, 'scoring.save')}
      </button>
    </div>
  )
}
