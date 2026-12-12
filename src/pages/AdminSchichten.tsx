import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  createShift,
  DEFAULT_SCORING_CONFIG,
  DEFAULT_TERMINOLOGY,
  fetchOpeningHours,
  fetchShifts,
  fetchVenue,
  setVenueUsesShifts,
  updateScoringConfig,
  updateShift,
  updateTerminology,
  upsertOpeningHour,
  type OpeningHour,
  type ScoringConfig,
  type TerminologyConfig,
  type VenueShift
} from '../lib/supabase'
import { normalizeLang, t, terminology, type Lang } from '../lib/i18n'
import TermEditorRow from '../components/TermEditorRow'

const WEEKDAYS = [1, 2, 3, 4, 5, 6, 0] // Montag zuerst

function timeInput(value: string | null): string {
  if (!value) return ''
  return value.slice(0, 5) // 'HH:MM:SS' -> 'HH:MM'
}

export default function AdminSchichten() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const isAdmin = profile?.role === 'manager' || profile?.role === 'inhaber'

  const [shifts, setShifts] = useState<VenueShift[]>([])
  const [hours, setHours] = useState<Record<number, OpeningHour | undefined>>({})
  const [usesShifts, setUsesShifts] = useState(true)
  const [scoring, setScoring] = useState<ScoringConfig>(DEFAULT_SCORING_CONFIG)
  const [savingScoring, setSavingScoring] = useState(false)
  const [scoringSaved, setScoringSaved] = useState(false)
  const [tc, setTc] = useState<TerminologyConfig>(DEFAULT_TERMINOLOGY)
  const [savingTc, setSavingTc] = useState(false)
  const [tcSaved, setTcSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyKey, setBusyKey] = useState<string | null>(null)

  const [showAddShift, setShowAddShift] = useState(false)
  const [shiftName, setShiftName] = useState('')
  const [shiftStart, setShiftStart] = useState('08:00')
  const [shiftEnd, setShiftEnd] = useState('16:00')
  const [creatingShift, setCreatingShift] = useState(false)

  const load = () => {
    if (!profile) return
    setLoading(true)
    Promise.all([
      fetchShifts(profile.venue_id, { includeInactive: true }),
      fetchOpeningHours(profile.venue_id),
      fetchVenue(profile.venue_id)
    ])
      .then(([shiftData, hourData, venueData]) => {
        setShifts(shiftData)
        const byWeekday: Record<number, OpeningHour> = {}
        hourData.forEach((h) => { byWeekday[h.weekday] = h })
        setHours(byWeekday)
        if (venueData) {
          setUsesShifts(venueData.uses_shifts ?? true)
          setScoring(venueData.scoring_config ?? DEFAULT_SCORING_CONFIG)
          setTc(venueData.terminology ?? DEFAULT_TERMINOLOGY)
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : t(lang, 'categories.loadError')))
      .finally(() => setLoading(false))
  }

  useEffect(load, [profile?.venue_id])

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md p-5">
        <header className="flex items-center justify-between py-3">
          <h1 className="text-lg font-semibold">{t(lang, 'shifts.title')}</h1>
          <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </header>
        <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'categories.noAccess')}</p>
      </div>
    )
  }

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

  const handleSaveScoring = async () => {
    if (!profile) return
    setSavingScoring(true)
    setScoringSaved(false)
    setError(null)
    try {
      await updateScoringConfig(profile.venue_id, scoring)
      setScoringSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setSavingScoring(false)
    }
  }

  const handleToggleUsesShifts = async () => {
    if (!profile) return
    const next = !usesShifts
    setUsesShifts(next)
    setError(null)
    try {
      await setVenueUsesShifts(profile.venue_id, next)
    } catch (err) {
      setUsesShifts(!next)
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    }
  }

  const handleCreateShift = async () => {
    if (!profile || !shiftName.trim()) return
    setCreatingShift(true)
    setError(null)
    try {
      const maxSort = shifts.reduce((m, s) => Math.max(m, s.sort_order), 0)
      await createShift({
        venue_id: profile.venue_id,
        name: shiftName.trim(),
        start_time: `${shiftStart}:00`,
        end_time: `${shiftEnd}:00`,
        sort_order: maxSort + 1
      })
      setShiftName('')
      setShowAddShift(false)
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setCreatingShift(false)
    }
  }

  const toggleShiftActive = async (s: VenueShift) => {
    setBusyKey(`shift-${s.id}`)
    setError(null)
    try {
      await updateShift(s.id, { is_active: !s.is_active })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setBusyKey(null)
    }
  }

  const handleOpeningChange = async (weekday: number, patch: { is_closed?: boolean; open_time?: string | null; close_time?: string | null }) => {
    if (!profile) return
    const current = hours[weekday]
    const next = {
      venue_id: profile.venue_id,
      weekday,
      is_closed: patch.is_closed ?? current?.is_closed ?? false,
      open_time: patch.open_time !== undefined ? patch.open_time : current?.open_time ?? '12:00:00',
      close_time: patch.close_time !== undefined ? patch.close_time : current?.close_time ?? '22:00:00'
    }
    setBusyKey(`hours-${weekday}`)
    setError(null)
    try {
      await upsertOpeningHour(next)
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'categories.actionError'))
    } finally {
      setBusyKey(null)
    }
  }

  const sortedShifts = [...shifts].sort((a, b) => a.sort_order - b.sort_order)

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">{terminology.shiftsTitle(lang, tc)}</h1>
        <div className="flex items-center gap-2">
          <Link to="/hilfe#schichten" aria-label={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
          <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </div>
      </header>

      <div className="rounded-xl border border-diabla-outline/40 p-3">
        <div className="text-sm font-medium">{t(lang, 'bezeichnung.heading')}</div>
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

      <label className="mt-4 flex items-center justify-between rounded-xl border border-diabla-outline/40 p-3">
        <div>
          <div className="text-sm font-medium">{terminology.shiftsUsesLabel(lang, tc)}</div>
          <div className="text-xs text-diabla-muted">{terminology.shiftsUsesHint(lang, tc)}</div>
        </div>
        <input type="checkbox" checked={usesShifts} onChange={handleToggleUsesShifts} className="h-5 w-5 accent-diabla-gold" />
      </label>

      {usesShifts && (
        <>
          <h2 className="mt-5 text-sm font-semibold text-diabla-muted">{terminology.shiftsHeading(lang, tc)}</h2>

          <button
            type="button"
            onClick={() => setShowAddShift((v) => !v)}
            className="mt-2 w-full rounded-lg border border-diabla-gold/50 py-2 text-sm font-semibold text-diabla-gold"
          >
            {terminology.shiftsAddButton(lang, tc)}
          </button>

          {showAddShift && (
            <div className="mt-3 space-y-2 rounded-xl border border-diabla-outline/40 p-4">
              <input value={shiftName} onChange={(e) => setShiftName(e.target.value)} placeholder={t(lang, 'shifts.name')} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm" />
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="text-xs text-diabla-muted">{t(lang, 'shifts.start')}</label>
                  <input type="time" value={shiftStart} onChange={(e) => setShiftStart(e.target.value)} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm" />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-diabla-muted">{t(lang, 'shifts.end')}</label>
                  <input type="time" value={shiftEnd} onChange={(e) => setShiftEnd(e.target.value)} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowAddShift(false)} className="flex-1 rounded-lg border border-diabla-outline py-2 text-sm text-diabla-muted">
                  {t(lang, 'categories.cancel')}
                </button>
                <button
                  type="button"
                  onClick={handleCreateShift}
                  disabled={creatingShift || !shiftName.trim()}
                  className="flex-1 rounded-lg bg-diabla-gold py-2 text-sm font-semibold text-diabla-bg disabled:opacity-50"
                >
                  {creatingShift ? t(lang, 'categories.creating') : t(lang, 'categories.create')}
                </button>
              </div>
            </div>
          )}

          <ul className="mt-3 space-y-2">
            {sortedShifts.map((s) => (
              <li key={s.id} className={`flex items-center justify-between rounded-xl border border-diabla-outline/40 p-3 ${!s.is_active ? 'opacity-50' : ''}`}>
                <div>
                  <div className="text-sm font-medium">{s.name}</div>
                  <div className="text-xs text-diabla-muted">
                    {timeInput(s.start_time)}–{timeInput(s.end_time)}
                    {!s.is_active && <> · {t(lang, 'categories.inactiveBadge')}</>}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={busyKey === `shift-${s.id}`}
                  onClick={() => toggleShiftActive(s)}
                  className="rounded-lg border border-diabla-outline px-2 py-1 text-xs text-diabla-muted disabled:opacity-50"
                >
                  {s.is_active ? t(lang, 'categories.deactivate') : t(lang, 'categories.reactivate')}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2 className="mt-6 text-sm font-semibold text-diabla-muted">{t(lang, 'shifts.openingHeading')}</h2>
      <ul className="mt-2 space-y-2">
        {WEEKDAYS.map((weekday) => {
          const h = hours[weekday]
          const closed = h?.is_closed ?? false
          return (
            <li key={weekday} className="rounded-xl border border-diabla-outline/40 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{t(lang, `shifts.weekday.${weekday}` as any)}</span>
                <label className="flex items-center gap-2 text-xs text-diabla-muted">
                  {t(lang, 'shifts.closed')}
                  <input
                    type="checkbox"
                    checked={closed}
                    disabled={busyKey === `hours-${weekday}`}
                    onChange={(e) => handleOpeningChange(weekday, { is_closed: e.target.checked })}
                    className="h-4 w-4 accent-diabla-gold"
                  />
                </label>
              </div>
              {!closed && (
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="time"
                    value={timeInput(h?.open_time ?? '12:00:00')}
                    disabled={busyKey === `hours-${weekday}`}
                    onChange={(e) => handleOpeningChange(weekday, { open_time: `${e.target.value}:00` })}
                    className="flex-1 rounded-lg border border-diabla-outline bg-transparent px-2 py-1.5 text-sm"
                  />
                  <span className="text-diabla-muted">–</span>
                  <input
                    type="time"
                    value={timeInput(h?.close_time ?? '22:00:00')}
                    disabled={busyKey === `hours-${weekday}`}
                    onChange={(e) => handleOpeningChange(weekday, { close_time: `${e.target.value}:00` })}
                    className="flex-1 rounded-lg border border-diabla-outline bg-transparent px-2 py-1.5 text-sm"
                  />
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <h2 className="mt-6 flex items-center gap-2 text-sm font-semibold text-diabla-muted">
        {t(lang, 'scoring.heading')}
        <Link to="/hilfe#kriterien" aria-label={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-1.5 text-xs font-normal">❔</Link>
      </h2>
      <p className="mt-1 text-xs text-diabla-muted">{t(lang, 'scoring.hint')}</p>

      <div className="mt-3 space-y-3 rounded-xl border border-diabla-red/40 bg-diabla-red/5 p-4">
        <div className="text-sm font-medium">{t(lang, 'scoring.problemHeading')}</div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-diabla-muted">{t(lang, 'scoring.magnitudeLabel')}</span>
          <select
            value={scoring.problem_magnitude}
            onChange={(e) => { setScoring((s) => ({ ...s, problem_magnitude: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 })); setScoringSaved(false) }}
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
            onChange={(e) => { setScoring((s) => ({ ...s, problem_min_categories: Math.max(1, Number(e.target.value)) })); setScoringSaved(false) }}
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
            onChange={(e) => { setScoring((s) => ({ ...s, super_magnitude: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 })); setScoringSaved(false) }}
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
            onChange={(e) => { setScoring((s) => ({ ...s, super_min_categories: Math.max(1, Number(e.target.value)) })); setScoringSaved(false) }}
            className="w-16 rounded-lg border border-diabla-outline bg-transparent px-2 py-1"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleSaveScoring}
        disabled={savingScoring}
        className="mt-3 w-full rounded-lg bg-diabla-gold py-2.5 text-sm font-semibold text-diabla-bg disabled:opacity-50"
      >
        {savingScoring ? t(lang, 'scoring.saving') : scoringSaved ? t(lang, 'scoring.saved') : t(lang, 'scoring.save')}
      </button>
    </div>
  )
}
