import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { createOwnProfile, fetchVenueByInviteCode, type StaffRole, type Venue } from '../lib/supabase'
import { LANGUAGE_NAMES, SUPPORTED_LANGS, normalizeLang, roleLabel, t, type Lang } from '../lib/i18n'

const ROLES: StaffRole[] = ['kellner', 'barkeeper', 'host', 'koch', 'schichtleiter', 'manager', 'inhaber']

export default function Onboarding() {
  const { session, profile, refreshProfile } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState<'code' | 'profile'>('code')
  const [code, setCode] = useState('')
  const [venue, setVenue] = useState<Venue | null>(null)
  const [name, setName] = useState('')
  const [role, setRole] = useState<StaffRole>('kellner')
  const [language, setLanguage] = useState<Lang>(normalizeLang(navigator.language.slice(0, 2)))
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const lang = language

  if (!session) return <Navigate to="/login" replace />
  if (profile) return <Navigate to="/verlauf" replace />

  const checkCode = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const found = await fetchVenueByInviteCode(code)
      if (!found) {
        setError(t(lang, 'onboarding.codeNotFound'))
      } else {
        setVenue(found)
        setStep('profile')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'onboarding.checkError'))
    } finally {
      setBusy(false)
    }
  }

  const createProfile = async (e: FormEvent) => {
    e.preventDefault()
    if (!venue) return
    setError(null)
    setBusy(true)
    try {
      await createOwnProfile({ id: session.user.id, venue_id: venue.id, name, role, language })
      await refreshProfile()
      navigate('/verlauf')
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'onboarding.profileError'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-diabla-gold">{t(lang, 'onboarding.welcome')}</h1>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as Lang)}
          className="rounded-lg border border-diabla-outline bg-diabla-bg px-2 py-1 text-xs"
        >
          {SUPPORTED_LANGS.map((l) => (
            <option key={l} value={l}>{LANGUAGE_NAMES[l]}</option>
          ))}
        </select>
      </div>

      {step === 'code' && (
        <form onSubmit={checkCode} className="mt-6 space-y-4">
          <p className="text-sm text-diabla-muted">{t(lang, 'onboarding.codeHint')}</p>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="z. B. GUSTOS2026"
            className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 uppercase tracking-wide"
          />
          {error && <p className="text-sm text-diabla-red">{error}</p>}
          <button
            type="submit"
            disabled={busy || code.trim().length === 0}
            className="w-full rounded-lg bg-diabla-gold py-2.5 font-semibold text-diabla-bg disabled:opacity-50"
          >
            {busy ? t(lang, 'onboarding.checking') : t(lang, 'onboarding.next')}
          </button>
        </form>
      )}

      {step === 'profile' && venue && (
        <form onSubmit={createProfile} className="mt-6 space-y-4">
          <div className="rounded-lg border border-diabla-gold/40 bg-diabla-gold/10 p-3 text-sm">
            {t(lang, 'onboarding.venueLabel')}: <strong>{venue.name}</strong>
          </div>
          <label className="block text-sm">
            {t(lang, 'onboarding.nameLabel')}
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            {t(lang, 'onboarding.roleLabel')}
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as StaffRole)}
              className="mt-1 w-full rounded-lg border border-diabla-outline bg-diabla-bg px-3 py-2"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>{roleLabel(r, lang)}</option>
              ))}
            </select>
          </label>
          {error && <p className="text-sm text-diabla-red">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-diabla-gold py-2.5 font-semibold text-diabla-bg disabled:opacity-50"
          >
            {busy ? t(lang, 'onboarding.starting') : t(lang, 'onboarding.start')}
          </button>
        </form>
      )}
    </div>
  )
}
