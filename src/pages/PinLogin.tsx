import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fetchStaffDirectory, fetchVenueByInviteCode, signInWithPassword, type StaffDirectoryEntry, type Venue } from '../lib/supabase'
import { detectLang, roleLabel, t, type Lang } from '../lib/i18n'

export default function PinLogin() {
  const [lang] = useState<Lang>(detectLang())
  const navigate = useNavigate()

  const [step, setStep] = useState<'code' | 'name' | 'pin'>('code')
  const [code, setCode] = useState('')
  const [venue, setVenue] = useState<Venue | null>(null)
  const [staff, setStaff] = useState<StaffDirectoryEntry[]>([])
  const [selected, setSelected] = useState<StaffDirectoryEntry | null>(null)
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const checkCode = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const found = await fetchVenueByInviteCode(code)
      if (!found) {
        setError(t(lang, 'pinLogin.codeNotFound'))
      } else {
        const list = await fetchStaffDirectory(found.id)
        setVenue(found)
        setStaff(list)
        setStep('name')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'pinLogin.codeNotFound'))
    } finally {
      setBusy(false)
    }
  }

  const chooseStaff = (entry: StaffDirectoryEntry) => {
    setSelected(entry)
    setPin('')
    setError(null)
    setStep('pin')
  }

  const submitPin = async (value: string) => {
    if (!selected || value.length !== 6) return
    setBusy(true)
    setError(null)
    try {
      await signInWithPassword(selected.login_email, value)
      navigate('/verlauf')
    } catch {
      setError(t(lang, 'pinLogin.wrongPin'))
      setPin('')
    } finally {
      setBusy(false)
    }
  }

  const handlePinDigit = (digit: string) => {
    if (pin.length >= 6) return
    const next = pin + digit
    setPin(next)
    if (next.length === 6) submitPin(next)
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
      <h1 className="text-2xl font-bold text-diabla-gold">{t(lang, 'pinLogin.title')}</h1>

      {step === 'code' && (
        <form onSubmit={checkCode} className="mt-6 space-y-4">
          <p className="text-sm text-diabla-muted">{t(lang, 'pinLogin.codeHint')}</p>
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
            {t(lang, 'onboarding.next')}
          </button>
        </form>
      )}

      {step === 'name' && venue && (
        <div className="mt-6">
          <p className="text-sm text-diabla-muted">{venue.name} · {t(lang, 'pinLogin.chooseName')}</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {staff.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => chooseStaff(s)}
                className="rounded-xl border border-diabla-outline/40 p-4 text-center hover:border-diabla-gold"
              >
                <div className="text-sm font-semibold">{s.name}</div>
                <div className="mt-1 text-xs text-diabla-muted">{roleLabel(s.role, lang)}</div>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setStep('code')} className="mt-6 text-sm text-diabla-muted">
            {t(lang, 'pinLogin.back')}
          </button>
        </div>
      )}

      {step === 'pin' && selected && (
        <div className="mt-6 flex flex-col items-center">
          <p className="text-sm text-diabla-muted">{t(lang, 'pinLogin.enterPin', { name: selected.name })}</p>
          <div className="mt-4 flex gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={`h-10 w-8 rounded-lg border text-center text-xl leading-10 ${
                  i < pin.length ? 'border-diabla-gold text-diabla-gold' : 'border-diabla-outline text-diabla-muted'
                }`}
              >
                {i < pin.length ? '•' : ''}
              </div>
            ))}
          </div>
          {error && <p className="mt-3 text-sm text-diabla-red">{error}</p>}
          <div className="mt-6 grid grid-cols-3 gap-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((key, i) =>
              key === '' ? (
                <div key={i} />
              ) : (
                <button
                  key={i}
                  type="button"
                  disabled={busy}
                  onClick={() => (key === '⌫' ? setPin((p) => p.slice(0, -1)) : handlePinDigit(key))}
                  className="h-14 w-14 rounded-full border border-diabla-outline text-lg disabled:opacity-50"
                >
                  {key}
                </button>
              )
            )}
          </div>
          <button type="button" onClick={() => setStep('name')} className="mt-6 text-sm text-diabla-muted">
            {t(lang, 'pinLogin.back')}
          </button>
        </div>
      )}

      <p className="mt-10 text-center text-sm text-diabla-muted">
        <Link to="/login" className="text-diabla-gold">{t(lang, 'pinLogin.useEmailInstead')}</Link>
      </p>
    </div>
  )
}
