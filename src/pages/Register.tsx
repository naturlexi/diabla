import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signUpWithPassword } from '../lib/supabase'
import { LANGUAGE_NAMES, SUPPORTED_LANGS, detectLang, t, tRaw, type Lang } from '../lib/i18n'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)
  const [lang, setLang] = useState<Lang>(detectLang())
  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const { session } = await signUpWithPassword(email, password)
      if (session) {
        navigate('/onboarding')
      } else {
        setNeedsConfirmation(true)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'register.error'))
    } finally {
      setBusy(false)
    }
  }

  if (needsConfirmation) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6 text-center">
        <h1 className="text-xl font-semibold text-diabla-gold">{t(lang, 'register.confirmTitle')}</h1>
        <p className="mt-3 text-sm text-diabla-muted">
          {tRaw(lang, 'register.confirmBody')
            .split('{{email}}')
            .flatMap((part, i, arr) => (i < arr.length - 1 ? [part, <strong key={i}>{email}</strong>] : [part]))}
        </p>
        <Link to="/login" className="mt-6 text-sm text-diabla-gold">
          {t(lang, 'register.confirmToLogin')}
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-diabla-gold">{t(lang, 'register.title')}</h1>
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value as Lang)}
          className="rounded-lg border border-diabla-outline bg-transparent px-2 py-1 text-xs"
        >
          {SUPPORTED_LANGS.map((l) => (
            <option key={l} value={l}>{LANGUAGE_NAMES[l]}</option>
          ))}
        </select>
      </div>
      <p className="mt-1 text-sm text-diabla-muted">{t(lang, 'register.subtitle')}</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <label className="block text-sm">
          {t(lang, 'login.email')}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          {t(lang, 'login.password')}
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2"
          />
        </label>

        {error && <p className="text-sm text-diabla-red">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-diabla-gold py-2.5 font-semibold text-diabla-bg disabled:opacity-50"
        >
          {busy ? t(lang, 'login.submitting') : t(lang, 'register.submit')}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-diabla-muted">
        {t(lang, 'register.hasAccount')}{' '}
        <Link to="/login" className="text-diabla-gold">
          {t(lang, 'register.loginLink')}
        </Link>
      </p>
    </div>
  )
}
