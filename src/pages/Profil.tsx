import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { signOut, updateOwnLanguage } from '../lib/supabase'
import { LANGUAGE_NAMES, SUPPORTED_LANGS, normalizeLang, roleLabel, t, type Lang } from '../lib/i18n'
import { getPushSubscriptionState, isPushSupported, subscribeToPush, unsubscribeFromPush } from '../lib/push'

export default function Profil() {
  const { profile, session, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [savingLang, setSavingLang] = useState(false)
  const [savedHint, setSavedHint] = useState(false)
  const lang = normalizeLang(profile?.language)
  const isManager = profile?.role === 'manager' || profile?.role === 'inhaber'

  const [pushState, setPushState] = useState<'subscribed' | 'unsubscribed' | 'denied' | null>(null)
  const [pushBusy, setPushBusy] = useState(false)
  const [pushError, setPushError] = useState(false)

  useEffect(() => {
    if (!isManager || !isPushSupported()) return
    getPushSubscriptionState().then(setPushState)
  }, [isManager])

  const handleTogglePush = async () => {
    if (!session || !profile) return
    setPushBusy(true)
    setPushError(false)
    try {
      if (pushState === 'subscribed') {
        await unsubscribeFromPush()
        setPushState('unsubscribed')
      } else {
        await subscribeToPush(session.user.id, profile.venue_id)
        setPushState('subscribed')
      }
    } catch {
      setPushError(true)
      setPushState(await getPushSubscriptionState())
    } finally {
      setPushBusy(false)
    }
  }

  const handleSignOut = async () => {
    setBusy(true)
    await signOut()
    navigate('/login')
  }

  const handleLanguageChange = async (newLang: Lang) => {
    if (!session) return
    setSavingLang(true)
    setSavedHint(false)
    try {
      await updateOwnLanguage(session.user.id, newLang)
      await refreshProfile()
      setSavedHint(true)
      setTimeout(() => setSavedHint(false), 2000)
    } finally {
      setSavingLang(false)
    }
  }

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">{t(lang, 'profil.title')}</h1>
          <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'profil.back')}</Link>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Link to="/hilfe" aria-label={t(lang, 'nav.hilfe')} title={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
        </div>
      </header>

      <div className="mt-2 flex items-start gap-2 rounded-xl border border-diabla-gold/30 bg-diabla-gold/10 p-3">
        <span className="text-base leading-none">ℹ️</span>
        <p className="text-xs leading-relaxed text-diabla-muted">{t(lang, 'profil.fairnessHinweis')}</p>
      </div>

      <div className="mt-5 space-y-3 rounded-xl border border-diabla-outline/40 p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-diabla-muted">{t(lang, 'profil.name')}</span>
          <span>{profile?.name ?? '—'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-diabla-muted">{t(lang, 'profil.role')}</span>
          <span>{profile ? roleLabel(profile.role, lang) : '—'}</span>
        </div>
        {!profile?.login_email && (
          <div className="flex justify-between">
            <span className="text-diabla-muted">{t(lang, 'profil.email')}</span>
            <span>{session?.user.email}</span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="text-diabla-muted">{t(lang, 'profil.language')}</span>
          <div className="flex items-center gap-2">
            {savedHint && <span className="text-xs text-diabla-gold">{t(lang, 'profil.languageSaved')} ✓</span>}
            <select
              value={lang}
              disabled={savingLang}
              onChange={(e) => handleLanguageChange(e.target.value as Lang)}
              className="rounded-lg border border-diabla-outline bg-diabla-bg px-2 py-1 text-xs disabled:opacity-50"
            >
              {SUPPORTED_LANGS.map((l) => (
                <option key={l} value={l}>{LANGUAGE_NAMES[l]}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {isManager && (
        <div className="mt-4 rounded-xl border border-diabla-outline/40 p-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-medium">{t(lang, 'profil.pushTitle')}</div>
              <p className="mt-1 text-xs leading-relaxed text-diabla-muted">{t(lang, 'profil.pushHint')}</p>
            </div>
            {isPushSupported() && pushState !== 'denied' && (
              <button
                type="button"
                onClick={handleTogglePush}
                disabled={pushBusy || pushState === null}
                className="shrink-0 rounded-lg border border-diabla-gold/50 bg-diabla-gold/10 px-3 py-1.5 text-xs font-medium text-diabla-gold disabled:opacity-50"
              >
                {pushState === 'subscribed' ? t(lang, 'profil.pushDisable') : t(lang, 'profil.pushEnable')}
              </button>
            )}
          </div>
          {pushState === 'subscribed' && (
            <p className="mt-2 text-xs text-diabla-gold">✓ {t(lang, 'profil.pushActive')}</p>
          )}
          {pushState === 'denied' && (
            <p className="mt-2 text-xs text-diabla-muted">{t(lang, 'profil.pushDenied')}</p>
          )}
          {!isPushSupported() && (
            <p className="mt-2 text-xs text-diabla-muted">{t(lang, 'profil.pushUnsupported')}</p>
          )}
          {pushError && <p className="mt-2 text-xs text-red-400">{t(lang, 'profil.pushError')}</p>}
        </div>
      )}

      {isManager && (
        <Link
          to="/admin"
          className="mt-6 flex items-center justify-between rounded-xl border border-diabla-gold/50 bg-diabla-gold/5 p-4"
        >
          <div>
            <div className="text-sm font-semibold text-diabla-gold">{t(lang, 'adminHome.openLink')}</div>
            <div className="mt-0.5 text-xs text-diabla-muted">{t(lang, 'adminHome.openLinkHint')}</div>
          </div>
          <span className="text-diabla-gold">→</span>
        </Link>
      )}

      <button
        type="button"
        onClick={handleSignOut}
        disabled={busy}
        className="mt-3 w-full rounded-lg border border-diabla-outline py-2.5 text-sm text-diabla-muted disabled:opacity-50"
      >
        {t(lang, 'profil.signOut')}
      </button>
    </div>
  )
}
