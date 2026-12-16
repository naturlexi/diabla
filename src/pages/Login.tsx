import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signInWithPassword } from '../lib/supabase'
import { LANGUAGE_NAMES, SUPPORTED_LANGS, detectLang, t, type Lang } from '../lib/i18n'
import Engelchen from '../components/icons/Engelchen'
import Diablito from '../components/icons/Diablito'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [lang, setLang] = useState<Lang>(detectLang())
  const navigate = useNavigate()
  const installWidgetRef = useRef<HTMLDivElement>(null)

  // PWAStore.io Install-Widget: deckt u.a. iOS Safari ab, wo es (anders als
  // Chrome/Edge/Android) gar keinen nativen Install-Prompt gibt. Script wird
  // bewusst per useEffect als echtes <script>-Element eingehaengt, nicht als
  // JSX <script>-Tag, da React eingebettete <script>-Tags nicht ausfuehrt.
  useEffect(() => {
    const container = installWidgetRef.current
    if (!container) return
    const script = document.createElement('script')
    script.src = 'https://pwastore.io/widget.js'
    script.async = true
    script.dataset.app = 'diabla'
    container.appendChild(script)
    return () => {
      container.innerHTML = ''
    }
  }, [])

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
    <div className="relative min-h-screen overflow-hidden">
      {/* Der rot/goldene Glow-Hintergrund kommt jetzt global aus App.tsx und gilt für alle Seiten der PWA */}
      <div className="relative mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
        <div className="flex justify-end">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
            className="rounded-lg border border-diabla-outline bg-transparent px-2 py-1 text-xs text-diabla-muted"
          >
            {SUPPORTED_LANGS.map((l) => (
              <option key={l} value={l}>{LANGUAGE_NAMES[l]}</option>
            ))}
          </select>
        </div>

        {/* Hero: Logo + Engelchen vs. Diablito + Tagline */}
        <div className="mt-2 flex flex-col items-center text-center">
          <div className="flex items-center gap-4">
            <div className="rounded-full border border-diabla-gold/40 bg-diabla-gold/10 p-3 shadow-[0_0_24px_rgba(212,175,55,0.25)]">
              <Engelchen filled size={40} />
            </div>
            <span className="text-xl font-black text-diabla-muted">×</span>
            <div className="rounded-full border border-diabla-red/40 bg-diabla-red/10 p-3 shadow-[0_0_24px_rgba(140,15,38,0.35)]">
              <Diablito filled size={40} />
            </div>
          </div>

          <h1 className="mt-5 text-4xl font-black tracking-tight text-diabla-gold drop-shadow-[0_0_18px_rgba(140,15,38,0.45)]">
            Diabla
          </h1>
          <p className="mt-2 text-sm font-semibold italic text-diabla-ivory">
            {t(lang, 'login.heroTagline')}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-diabla-muted">
            {t(lang, 'login.heroSubtitle')}
          </p>

          {/* Inline Install-Button (PWAStore.io-Widget, erscheint nur wenn installierbar/nicht installiert) */}
          <div ref={installWidgetRef} className="mt-4 flex justify-center" />
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4 rounded-2xl border border-diabla-outline/40 bg-black/10 p-5">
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
            className="w-full rounded-lg bg-diabla-gold py-2.5 font-semibold text-diabla-bg transition hover:brightness-110 disabled:opacity-50"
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

        {/* PWAStore.io App-Grade-Badge – verlinkt auf das offizielle Listing, dezent im Footer */}
        <div className="mt-8 flex justify-center opacity-70 transition hover:opacity-100">
          <a href="https://pwastore.io/app/diabla" target="_blank" rel="noopener">
            <img
              src="https://pwastore.io/badges/app-grade-dark.svg"
              alt="Diabla – App-Grade on PWAStore"
              width={212}
              height={48}
            />
          </a>
        </div>
      </div>
    </div>
  )
}
