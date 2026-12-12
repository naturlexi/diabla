import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signInWithPassword } from '../lib/supabase'
import { LANGUAGE_NAMES, SUPPORTED_LANGS, detectLang, t, type Lang } from '../lib/i18n'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [lang, setLang] = useState<Lang>(detectLang())
  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await signInWithPassword(email, password)
      navigate('/verlauf')
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'login.error'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-diabla-gold">Diabla</h1>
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
      <p className="mt-1 text-sm text-diabla-muted">{t(lang, 'login.subtitle')}</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <label className="block text-sm">
          {t(lang, 'login.email')}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2"
            placeholder={t(lang, 'login.emailPlaceholder')}
          />
        </label>
        <label className="block text-sm">
          {t(lang, 'login.password')}
          <input
            type="password"
            required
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
          {busy ? t(lang, 'login.submitting') : t(lang, 'login.submit')}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-diabla-muted">
        {t(lang, 'login.noAccount')}{' '}
        <Link to="/register" className="text-diabla-gold">
          {t(lang, 'login.registerLink')}
        </Link>
      </p>
      <p className="mt-2 text-center text-sm">
        <Link to="/pin" className="text-diabla-muted">{t(lang, 'pinLogin.title')} →</Link>
      </p>
    </div>
  )
}
