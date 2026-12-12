import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { DEFAULT_TERMINOLOGY, fetchVenue, signOut, updateOwnLanguage, type TerminologyConfig } from '../lib/supabase'
import { LANGUAGE_NAMES, SUPPORTED_LANGS, normalizeLang, roleLabel, t, terminology, type Lang } from '../lib/i18n'

export default function Profil() {
  const { profile, session, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [savingLang, setSavingLang] = useState(false)
  const [savedHint, setSavedHint] = useState(false)
  const [tc, setTc] = useState<TerminologyConfig>(DEFAULT_TERMINOLOGY)
  const lang = normalizeLang(profile?.language)

  useEffect(() => {
    if (!profile) return
    fetchVenue(profile.venue_id).then((v) => setTc(v?.terminology ?? DEFAULT_TERMINOLOGY)).catch(() => {})
  }, [profile?.venue_id])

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
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">{t(lang, 'profil.title')}</h1>
        <div className="flex items-center gap-2">
          <Link to="/hilfe" aria-label={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
          <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'profil.back')}</Link>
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

      {(profile?.role === 'manager' || profile?.role === 'inhaber') && (
        <div className="mt-6 space-y-2">
          <Link
            to="/admin/mitarbeiter"
            className="block w-full rounded-lg border border-diabla-gold/50 py-2.5 text-center text-sm font-semibold text-diabla-gold"
          >
            {t(lang, 'profil.adminLink')}
          </Link>
          <Link
            to="/admin/kategorien"
            className="block w-full rounded-lg border border-diabla-gold/50 py-2.5 text-center text-sm font-semibold text-diabla-gold"
          >
            {t(lang, 'profil.categoriesLink')}
          </Link>
          <Link
            to="/admin/tische"
            className="block w-full rounded-lg border border-diabla-gold/50 py-2.5 text-center text-sm font-semibold text-diabla-gold"
          >
            {terminology.tablesLink(lang, tc)}
          </Link>
          <Link
            to="/admin/schichten"
            className="block w-full rounded-lg border border-diabla-gold/50 py-2.5 text-center text-sm font-semibold text-diabla-gold"
          >
            {terminology.shiftsTitle(lang, tc)}
          </Link>
        </div>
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
