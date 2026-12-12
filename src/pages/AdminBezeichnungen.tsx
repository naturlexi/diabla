import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { DEFAULT_TERMINOLOGY, fetchVenue, updateTerminology, type TerminologyConfig } from '../lib/supabase'
import { normalizeLang, t, type Lang } from '../lib/i18n'
import TermEditorRow from '../components/TermEditorRow'

export default function AdminBezeichnungen() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const isAdmin = profile?.role === 'manager' || profile?.role === 'inhaber'

  const [tc, setTc] = useState<TerminologyConfig>(DEFAULT_TERMINOLOGY)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!profile) return
    setLoading(true)
    fetchVenue(profile.venue_id)
      .then((venue) => setTc(venue?.terminology ?? DEFAULT_TERMINOLOGY))
      .catch((err) => setError(err instanceof Error ? err.message : t(lang, 'categories.loadError')))
      .finally(() => setLoading(false))
  }, [profile?.venue_id])

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md p-5">
        <header className="flex items-center justify-between py-3">
          <h1 className="text-lg font-semibold">{t(lang, 'adminBezeichnungen.title')}</h1>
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
      await updateTerminology(profile.venue_id, tc)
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
          <h1 className="text-lg font-semibold">{t(lang, 'adminBezeichnungen.title')}</h1>
          <Link to="/admin" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Link to="/hilfe#bezeichnungen" aria-label={t(lang, 'nav.hilfe')} title={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
        </div>
      </header>

      {error && <p className="mt-2 text-sm text-diabla-red">{error}</p>}
      {loading && <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>}

      <p className="mt-1 text-xs leading-relaxed text-diabla-muted">{t(lang, 'adminBezeichnungen.hint')}</p>

      <div className="mt-4 rounded-xl border border-diabla-outline/40 p-3">
        <div className="text-sm font-medium">{t(lang, 'adminBezeichnungen.tableHeading')}</div>
        <p className="mt-1 text-xs text-diabla-muted">{t(lang, 'bezeichnung.hintTable')}</p>
        <div className="mt-2 flex items-center gap-2 text-xs text-diabla-muted">
          <span className="w-16 shrink-0" />
          <span className="w-1/2">{t(lang, 'bezeichnung.singular')}</span>
          <span className="w-1/2">{t(lang, 'bezeichnung.plural')}</span>
        </div>
        <div className="mt-1 space-y-1.5">
          {(['de', 'en', 'es'] as Lang[]).map((l) => (
            <TermEditorRow
              key={l}
              lang={l}
              singular={tc.unit_singular[l]}
              plural={tc.unit_plural[l]}
              onChange={(patch) => {
                setTc((prev) => ({
                  ...prev,
                  unit_singular: patch.singular !== undefined ? { ...prev.unit_singular, [l]: patch.singular } : prev.unit_singular,
                  unit_plural: patch.plural !== undefined ? { ...prev.unit_plural, [l]: patch.plural } : prev.unit_plural
                }))
                setSaved(false)
              }}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-diabla-outline/40 p-3">
        <div className="text-sm font-medium">{t(lang, 'adminBezeichnungen.shiftHeading')}</div>
        <p className="mt-1 text-xs text-diabla-muted">{t(lang, 'bezeichnung.hintShift')}</p>
        <div className="mt-2 flex items-center gap-2 text-xs text-diabla-muted">
          <span className="w-16 shrink-0" />
          <span className="w-1/2">{t(lang, 'bezeichnung.singular')}</span>
          <span className="w-1/2">{t(lang, 'bezeichnung.plural')}</span>
        </div>
        <div className="mt-1 space-y-1.5">
          {(['de', 'en', 'es'] as Lang[]).map((l) => (
            <TermEditorRow
              key={l}
              lang={l}
              singular={tc.shift_singular[l]}
              plural={tc.shift_plural[l]}
              onChange={(patch) => {
                setTc((prev) => ({
                  ...prev,
                  shift_singular: patch.singular !== undefined ? { ...prev.shift_singular, [l]: patch.singular } : prev.shift_singular,
                  shift_plural: patch.plural !== undefined ? { ...prev.shift_plural, [l]: patch.plural } : prev.shift_plural
                }))
                setSaved(false)
              }}
            />
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="mt-4 w-full rounded-lg bg-diabla-gold py-2.5 text-sm font-semibold text-diabla-bg disabled:opacity-50"
      >
        {saving ? t(lang, 'bezeichnung.saving') : saved ? t(lang, 'bezeichnung.saved') : t(lang, 'bezeichnung.save')}
      </button>
    </div>
  )
}
