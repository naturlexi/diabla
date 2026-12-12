import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { clearDemoData, seedDemoData, type DemoSeedResult } from '../lib/supabase'
import { normalizeLang, roleLabel, t } from '../lib/i18n'

export default function AdminTestdaten() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const isAdmin = profile?.role === 'manager' || profile?.role === 'inhaber'

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<DemoSeedResult | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md p-5">
        <header className="flex items-center justify-between py-3">
          <h1 className="text-lg font-semibold">{t(lang, 'demoData.title')}</h1>
          <Link to="/admin" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </header>
        <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'categories.noAccess')}</p>
      </div>
    )
  }

  const handleSeed = async () => {
    setBusy(true)
    setError(null)
    try {
      const res = await seedDemoData()
      setResult(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'demoData.error'))
    } finally {
      setBusy(false)
    }
  }

  const handleClear = async () => {
    setBusy(true)
    setError(null)
    try {
      await clearDemoData()
      setResult(null)
      setConfirmClear(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'demoData.error'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">{t(lang, 'demoData.title')}</h1>
          <Link to="/admin" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Link to="/hilfe#testdaten" aria-label={t(lang, 'nav.hilfe')} title={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
        </div>
      </header>

      <p className="mt-2 text-sm text-diabla-muted">{t(lang, 'demoData.intro')}</p>

      {error && <p className="mt-3 text-sm text-diabla-red">{error}</p>}

      <button
        type="button"
        onClick={handleSeed}
        disabled={busy}
        className="mt-4 w-full rounded-lg bg-diabla-gold py-2 text-sm font-semibold text-diabla-bg disabled:opacity-50"
      >
        {busy ? t(lang, 'demoData.working') : t(lang, 'demoData.seedButton')}
      </button>

      {!confirmClear ? (
        <button
          type="button"
          onClick={() => setConfirmClear(true)}
          disabled={busy}
          className="mt-2 w-full rounded-lg border border-diabla-red/60 py-2 text-sm font-semibold text-diabla-red disabled:opacity-50"
        >
          {t(lang, 'demoData.clearButton')}
        </button>
      ) : (
        <div className="mt-2 space-y-2 rounded-xl border border-diabla-red/60 p-3">
          <p className="text-sm">{t(lang, 'demoData.clearConfirm')}</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="flex-1 rounded-lg border border-diabla-outline py-2 text-sm text-diabla-muted"
            >
              {t(lang, 'categories.cancel')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={busy}
              className="flex-1 rounded-lg bg-diabla-red py-2 text-sm font-semibold text-diabla-ivory disabled:opacity-50"
            >
              {busy ? t(lang, 'demoData.working') : t(lang, 'demoData.clearConfirmButton')}
            </button>
          </div>
        </div>
      )}

      {result && (
        <div className="mt-4 space-y-3 rounded-xl border border-diabla-gold/50 p-4">
          <h2 className="text-sm font-semibold text-diabla-gold">{t(lang, 'demoData.doneTitle')}</h2>
          <p className="text-xs text-diabla-muted">{t(lang, 'demoData.doneHint')}</p>
          <ul className="space-y-1.5">
            {result.staff.map((s) => (
              <li key={s.name} className="flex items-center justify-between rounded-lg border border-diabla-outline/40 px-3 py-2 text-sm">
                <span>{s.name} <span className="text-diabla-muted">· {roleLabel(s.role, lang)}</span></span>
                <span className="font-mono text-diabla-gold">{s.pin}</span>
              </li>
            ))}
          </ul>
          {result.venue_invite_code && (
            <p className="text-xs text-diabla-muted">
              {t(lang, 'demoData.inviteCodeHint', { code: result.venue_invite_code })}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
