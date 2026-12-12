import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  createStaffWithPin,
  fetchStaff,
  resetStaffPin,
  setStaffActive,
  setStaffDepartment,
  type Department,
  type Profile,
  type StaffRole
} from '../lib/supabase'
import { ALL_DEPARTMENTS, ALL_STAFF_ROLES, departmentLabel, normalizeLang, roleLabel, t } from '../lib/i18n'

const NO_DEPARTMENT = '__none__'

export default function AdminMitarbeiter() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const isAdmin = profile?.role === 'manager' || profile?.role === 'inhaber'

  const [staff, setStaff] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')
  const [newRole, setNewRole] = useState<StaffRole>('kellner')
  const [newDepartment, setNewDepartment] = useState<string>(NO_DEPARTMENT)
  const [creating, setCreating] = useState(false)
  const [revealedPin, setRevealedPin] = useState<{ name: string; pin: string } | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = () => {
    if (!profile) return
    setLoading(true)
    fetchStaff(profile.venue_id)
      .then(setStaff)
      .catch((err) => setError(err instanceof Error ? err.message : t(lang, 'admin.loadError')))
      .finally(() => setLoading(false))
  }

  useEffect(load, [profile?.venue_id])

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md p-5">
        <header className="flex items-center justify-between py-3">
          <h1 className="text-lg font-semibold">{t(lang, 'admin.title')}</h1>
          <Link to="/admin" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </header>
        <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'admin.noAccess')}</p>
      </div>
    )
  }

  const handleCreate = async () => {
    if (!newName.trim()) return
    setCreating(true)
    setError(null)
    try {
      // Neue Mitarbeiter:innen starten IMMER auf Englisch, unabhaengig von der Sprache
      // des anlegenden Managers – jede:r stellt die eigene Sprache danach selbst im Profil um.
      const result = await createStaffWithPin({
        name: newName.trim(),
        role: newRole,
        language: 'en',
        department: newDepartment === NO_DEPARTMENT ? null : (newDepartment as Department)
      })
      setRevealedPin({ name: result.name, pin: result.pin })
      setShowAdd(false)
      setNewName('')
      setNewRole('kellner')
      setNewDepartment(NO_DEPARTMENT)
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'admin.actionError'))
    } finally {
      setCreating(false)
    }
  }

  const handleToggleActive = async (p: Profile) => {
    setBusyId(p.id)
    setError(null)
    try {
      await setStaffActive(p.id, !p.is_active)
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'admin.actionError'))
    } finally {
      setBusyId(null)
    }
  }

  const handleDepartmentChange = async (p: Profile, value: string) => {
    setBusyId(p.id)
    setError(null)
    try {
      await setStaffDepartment(p.id, value === NO_DEPARTMENT ? null : (value as Department))
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'admin.actionError'))
    } finally {
      setBusyId(null)
    }
  }

  const handleResetPin = async (p: Profile) => {
    setBusyId(p.id)
    setError(null)
    try {
      const result = await resetStaffPin(p.id)
      setRevealedPin({ name: p.name, pin: result.pin })
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'admin.actionError'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">{t(lang, 'admin.title')}</h1>
          <Link to="/admin" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Link to="/hilfe#mitarbeiter" aria-label={t(lang, 'nav.hilfe')} title={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
        </div>
      </header>

      <button
        type="button"
        onClick={() => setShowAdd((v) => !v)}
        className="w-full rounded-lg border border-diabla-gold/50 py-2 text-sm font-semibold text-diabla-gold"
      >
        {t(lang, 'admin.add')}
      </button>

      {showAdd && (
        <div className="mt-3 space-y-3 rounded-xl border border-diabla-outline/40 p-4">
          <h2 className="text-sm font-semibold">{t(lang, 'admin.addTitle')}</h2>
          <label className="block text-sm">
            {t(lang, 'admin.nameLabel')}
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            {t(lang, 'admin.roleLabel')}
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as StaffRole)}
              className="mt-1 w-full rounded-lg border border-diabla-outline bg-diabla-bg px-3 py-2"
            >
              {ALL_STAFF_ROLES.map((r) => (
                <option key={r} value={r}>{roleLabel(r, lang)}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            {t(lang, 'admin.departmentLabel')}
            <select
              value={newDepartment}
              onChange={(e) => setNewDepartment(e.target.value)}
              className="mt-1 w-full rounded-lg border border-diabla-outline bg-diabla-bg px-3 py-2"
            >
              <option value={NO_DEPARTMENT}>{t(lang, 'department.none')}</option>
              {ALL_DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{departmentLabel(d, lang)}</option>
              ))}
            </select>
            <span className="mt-1 block text-xs text-diabla-muted">{t(lang, 'admin.departmentHint')}</span>
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="flex-1 rounded-lg border border-diabla-outline py-2 text-sm text-diabla-muted"
            >
              {t(lang, 'admin.cancel')}
            </button>
            <button
              type="button"
              onClick={handleCreate}
              disabled={creating || !newName.trim()}
              className="flex-1 rounded-lg bg-diabla-gold py-2 text-sm font-semibold text-diabla-bg disabled:opacity-50"
            >
              {creating ? t(lang, 'admin.creating') : t(lang, 'admin.create')}
            </button>
          </div>
        </div>
      )}

      {error && <p className="mt-3 text-sm text-diabla-red">{error}</p>}
      {loading && <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>}

      <ul className="mt-4 space-y-2">
        {staff.map((p) => (
          <li key={p.id} className={`rounded-xl border border-diabla-outline/40 p-3 ${p.is_active === false ? 'opacity-50' : ''}`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-sm font-medium">
                  {p.name}
                  {p.is_demo && (
                    <span className="rounded-full border border-diabla-gold/50 px-1.5 py-0.5 text-[10px] font-semibold text-diabla-gold">
                      {t(lang, 'demo.badge')}
                    </span>
                  )}
                </div>
                <div className="text-xs text-diabla-muted">
                  {roleLabel(p.role, lang)}
                  {p.is_active === false && <> · {t(lang, 'admin.inactiveBadge')}</>}
                  {!p.login_email && <> · {t(lang, 'admin.emailLoginBadge')}</>}
                </div>
              </div>
            </div>
            <label className="mt-2 block text-xs text-diabla-muted">
              {t(lang, 'admin.departmentLabel')}
              <select
                value={p.department ?? NO_DEPARTMENT}
                disabled={busyId === p.id}
                onChange={(e) => handleDepartmentChange(p, e.target.value)}
                className="mt-1 w-full rounded-lg border border-diabla-outline bg-diabla-bg px-2 py-1.5 text-xs disabled:opacity-50"
              >
                <option value={NO_DEPARTMENT}>{t(lang, 'department.none')}</option>
                {ALL_DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{departmentLabel(d, lang)}</option>
                ))}
              </select>
            </label>
            <div className="mt-2 flex gap-2">
              {p.login_email && (
                <button
                  type="button"
                  disabled={busyId === p.id}
                  onClick={() => handleResetPin(p)}
                  className="flex-1 rounded-lg border border-diabla-outline py-1.5 text-xs text-diabla-muted disabled:opacity-50"
                >
                  {t(lang, 'admin.resetPin')}
                </button>
              )}
              <button
                type="button"
                disabled={busyId === p.id}
                onClick={() => handleToggleActive(p)}
                className="flex-1 rounded-lg border border-diabla-outline py-1.5 text-xs text-diabla-muted disabled:opacity-50"
              >
                {p.is_active === false ? t(lang, 'admin.reactivate') : t(lang, 'admin.deactivate')}
              </button>
            </div>
          </li>
        ))}
      </ul>

      {revealedPin && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/60 p-6">
          <div className="w-full max-w-sm rounded-xl border border-diabla-gold/50 bg-diabla-bg p-5 text-center">
            <h2 className="text-sm font-semibold text-diabla-gold">{t(lang, 'admin.pinCreatedTitle')}</h2>
            <div className="mt-3 font-mono text-3xl tracking-widest">{revealedPin.pin}</div>
            <p className="mt-3 text-xs text-diabla-muted">{t(lang, 'admin.pinCreatedHint', { name: revealedPin.name })}</p>
            <button
              type="button"
              onClick={() => setRevealedPin(null)}
              className="mt-4 w-full rounded-lg bg-diabla-gold py-2 text-sm font-semibold text-diabla-bg"
            >
              {t(lang, 'admin.close')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
