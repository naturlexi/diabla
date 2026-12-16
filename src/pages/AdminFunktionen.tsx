import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { DEFAULT_FEATURES, fetchVenue, updateFeatures, type FeatureFlags } from '../lib/supabase'
import { normalizeLang, t } from '../lib/i18n'

interface ToggleRow {
  key: keyof FeatureFlags
  label: string
  hint: string
}

export default function AdminFunktionen() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const isAdmin = profile?.role === 'manager' || profile?.role === 'inhaber'

  const [features, setFeatures] = useState<FeatureFlags>(DEFAULT_FEATURES)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!profile) return
    setLoading(true)
    fetchVenue(profile.venue_id)
      .then((v) => setFeatures(v?.features ?? DEFAULT_FEATURES))
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false))
  }, [profile?.venue_id])

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md p-5">
        <header className="flex items-center justify-between py-3">
          <h1 className="text-lg font-semibold">{t(lang, 'adminFunktionen.title')}</h1>
          <Link to="/admin" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </header>
        <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'categories.noAccess')}</p>
      </div>
    )
  }

  const toggle = async (key: keyof FeatureFlags) => {
    if (!profile) return
    const next = { ...features, [key]: !features[key] }
    setFeatures(next)
    setSaving(true)
    setError(null)
    try {
      await updateFeatures(profile.venue_id, next)
    } catch (err) {
      setFeatures(features)
      setError(err instanceof Error ? err.message : t(lang, 'adminFunktionen.actionError'))
    } finally {
      setSaving(false)
    }
  }

  const rows: ToggleRow[] = [
    { key: 'leaderboard', label: t(lang, 'adminFunktionen.leaderboardLabel'), hint: t(lang, 'adminFunktionen.leaderboardHint') },
    { key: 'shift_handover', label: t(lang, 'adminFunktionen.shiftHandoverLabel'), hint: t(lang, 'adminFunktionen.shiftHandoverHint') },
    { key: 'analytics', label: t(lang, 'adminFunktionen.analyticsLabel'), hint: t(lang, 'adminFunktionen.analyticsHint') },
    { key: 'photo_attachments', label: t(lang, 'adminFunktionen.photoLabel'), hint: t(lang, 'adminFunktionen.photoHint') },
    { key: 'audio_attachments', label: t(lang, 'adminFunktionen.audioLabel'), hint: t(lang, 'adminFunktionen.audioHint') }
  ]

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">{t(lang, 'adminFunktionen.title')}</h1>
          <Link to="/admin" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Link to="/hilfe#admin-funktionen" aria-label={t(lang, 'nav.hilfe')} title={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
        </div>
      </header>

      <p className="mt-2 text-sm text-diabla-muted">{t(lang, 'adminFunktionen.hint')}</p>

      {error && <p className="mt-3 text-sm text-diabla-red">{error}</p>}
      {loading && <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>}

      {!loading && (
        <div className="mt-4 space-y-2">
          {rows.map((row) => (
            <label key={row.key} className="flex items-center justify-between rounded-xl border border-diabla-outline/40 p-3">
              <div>
                <div className="text-sm font-medium">{row.label}</div>
                <div className="text-xs text-diabla-muted">{row.hint}</div>
              </div>
              <input
                type="checkbox"
                checked={features[row.key]}
                onChange={() => void toggle(row.key)}
                disabled={saving}
                className="h-5 w-5 accent-diabla-gold"
              />
            </label>
          ))}
        </div>
      )}
    </div>
  )
}
