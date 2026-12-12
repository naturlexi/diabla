import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  createTable,
  DEFAULT_TERMINOLOGY,
  fetchTables,
  fetchVenue,
  updateTable,
  updateTerminology,
  type TerminologyConfig,
  type VenueTable
} from '../lib/supabase'
import { normalizeLang, t, terminology, type Lang } from '../lib/i18n'
import TermEditorRow from '../components/TermEditorRow'

export default function AdminTische() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const isAdmin = profile?.role === 'manager' || profile?.role === 'inhaber'

  const [tables, setTables] = useState<VenueTable[]>([])
  const [tc, setTc] = useState<TerminologyConfig>(DEFAULT_TERMINOLOGY)
  const [savingTc, setSavingTc] = useState(false)
  const [tcSaved, setTcSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const [showAdd, setShowAdd] = useState(false)
  const [name, setName] = useState('')
  const [area, setArea] = useState('')
  const [seats, setSeats] = useState('')
  const [creating, setCreating] = useState(false)

  const load = () => {
    if (!profile) return
    setLoading(true)
    Promise.all([fetchTables(profile.venue_id, { includeInactive: true }), fetchVenue(profile.venue_id)])
      .then(([tbls, venue]) => {
        setTables(tbls)
        setTc(venue?.terminology ?? DEFAULT_TERMINOLOGY)
      })
      .catch((err) => setError(err instanceof Error ? err.message : t(lang, 'categories.loadError')))
      .finally(() => setLoading(false))
  }

  useEffect(load, [profile?.venue_id])

  const handleSaveTc = async () => {
    if (!profile) return
    setSavingTc(true)
    setTcSaved(false)
    setError(null)
    try {
      await updateTerminology(profile.venue_id, tc)
      setTcSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setSavingTc(false)
    }
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md p-5">
        <header className="flex items-center justify-between py-3">
          <h1 className="text-lg font-semibold">{t(lang, 'tables.title')}</h1>
          <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </header>
        <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'categories.noAccess')}</p>
      </div>
    )
  }

  const handleCreate = async () => {
    if (!profile || !name.trim()) return
    setCreating(true)
    setError(null)
    try {
      const maxSort = tables.reduce((m, tb) => Math.max(m, tb.sort_order), 0)
      await createTable({
        venue_id: profile.venue_id,
        name: name.trim(),
        area: area.trim() || undefined,
        seats: seats.trim() ? Number(seats.trim()) : undefined,
        sort_order: maxSort + 1
      })
      setName(''); setArea(''); setSeats('')
      setShowAdd(false)
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setCreating(false)
    }
  }

  const toggleActive = async (tbl: VenueTable) => {
    setBusyId(tbl.id)
    setError(null)
    try {
      await updateTable(tbl.id, { is_active: !tbl.is_active })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setBusyId(null)
    }
  }

  const moveTable = async (tbl: VenueTable, direction: -1 | 1) => {
    const sorted = [...tables].sort((a, b) => a.sort_order - b.sort_order)
    const idx = sorted.findIndex((x) => x.id === tbl.id)
    const swapWith = sorted[idx + direction]
    if (!swapWith) return
    setBusyId(tbl.id)
    setError(null)
    try {
      await Promise.all([
        updateTable(tbl.id, { sort_order: swapWith.sort_order }),
        updateTable(swapWith.id, { sort_order: tbl.sort_order })
      ])
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setBusyId(null)
    }
  }

  const sorted = [...tables].sort((a, b) => a.sort_order - b.sort_order)

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">{terminology.tablesTitle(lang, tc)}</h1>
        <div className="flex items-center gap-2">
          <Link to="/hilfe#tische" aria-label={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
          <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </div>
      </header>

      <div className="rounded-xl border border-diabla-outline/40 p-3">
        <div className="text-sm font-medium">{t(lang, 'bezeichnung.heading')}</div>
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
                setTcSaved(false)
              }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={handleSaveTc}
          disabled={savingTc}
          className="mt-2 w-full rounded-lg bg-diabla-gold py-2 text-sm font-semibold text-diabla-bg disabled:opacity-50"
        >
          {savingTc ? t(lang, 'bezeichnung.saving') : tcSaved ? t(lang, 'bezeichnung.saved') : t(lang, 'bezeichnung.save')}
        </button>
      </div>

      {error && <p className="mt-2 text-sm text-diabla-red">{error}</p>}
      {loading && <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>}
      {!loading && tables.length === 0 && !showAdd && (
        <p className="mt-4 text-xs text-diabla-muted">{terminology.tablesNoneYet(lang, tc)}</p>
      )}

      <button
        type="button"
        onClick={() => setShowAdd((v) => !v)}
        className="mt-3 w-full rounded-lg border border-diabla-gold/50 py-2 text-sm font-semibold text-diabla-gold"
      >
        {terminology.tablesAddButton(lang, tc)}
      </button>

      {showAdd && (
        <div className="mt-3 space-y-2 rounded-xl border border-diabla-outline/40 p-4">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t(lang, 'tables.name')} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm" />
          <input value={area} onChange={(e) => setArea(e.target.value)} placeholder={t(lang, 'tables.area')} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm" />
          <input
            value={seats}
            onChange={(e) => setSeats(e.target.value.replace(/[^0-9]/g, ''))}
            placeholder={t(lang, 'tables.seats')}
            inputMode="numeric"
            className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="flex-1 rounded-lg border border-diabla-outline py-2 text-sm text-diabla-muted">
              {t(lang, 'categories.cancel')}
            </button>
            <button
              type="button"
              onClick={handleCreate}
              disabled={creating || !name.trim()}
              className="flex-1 rounded-lg bg-diabla-gold py-2 text-sm font-semibold text-diabla-bg disabled:opacity-50"
            >
              {creating ? t(lang, 'categories.creating') : t(lang, 'categories.create')}
            </button>
          </div>
        </div>
      )}

      <ul className="mt-3 space-y-2">
        {sorted.map((tbl, i) => (
          <li key={tbl.id} className={`flex items-center justify-between rounded-xl border border-diabla-outline/40 p-3 ${!tbl.is_active ? 'opacity-50' : ''}`}>
            <div>
              <div className="text-sm font-medium">{tbl.name}</div>
              <div className="text-xs text-diabla-muted">
                {[tbl.area, tbl.seats ? `${tbl.seats} 👤` : null].filter(Boolean).join(' · ')}
                {!tbl.is_active && <> · {t(lang, 'categories.inactiveBadge')}</>}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" disabled={busyId === tbl.id || i === 0} onClick={() => moveTable(tbl, -1)} className="h-7 w-7 rounded-full border border-diabla-outline text-xs disabled:opacity-30">
                {t(lang, 'categories.moveUp')}
              </button>
              <button type="button" disabled={busyId === tbl.id || i === sorted.length - 1} onClick={() => moveTable(tbl, 1)} className="h-7 w-7 rounded-full border border-diabla-outline text-xs disabled:opacity-30">
                {t(lang, 'categories.moveDown')}
              </button>
              <button
                type="button"
                disabled={busyId === tbl.id}
                onClick={() => toggleActive(tbl)}
                className="ml-1 rounded-lg border border-diabla-outline px-2 py-1 text-xs text-diabla-muted disabled:opacity-50"
              >
                {tbl.is_active ? t(lang, 'categories.deactivate') : t(lang, 'categories.reactivate')}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
