import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { normalizeLang, t } from '../lib/i18n'
import { findPriorRatingsByPhone, hashPhone, type PhoneCheckHit } from '../lib/supabase'

/** Doppel-Erfassungs-Schutz: prüft vor dem Anlegen, ob derselbe Gast schon von jemandem bewertet wurde. */
export default function GastCheck() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const lang = normalizeLang(profile?.language)

  const [phone, setPhone] = useState('')
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tooShort, setTooShort] = useState(false)
  const [hits, setHits] = useState<PhoneCheckHit[] | null>(null)

  const check = async () => {
    if (!profile) return
    setError(null)
    setTooShort(false)
    setHits(null)

    const phoneHash = await hashPhone(profile.venue_id, phone)
    if (!phoneHash) {
      setTooShort(true)
      return
    }

    setChecking(true)
    try {
      const result = await findPriorRatingsByPhone(profile.venue_id, phoneHash)
      setHits(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'gastcheck.checkError'))
    } finally {
      setChecking(false)
    }
  }

  const continueToNewRating = () => {
    navigate('/neue-bewertung', { state: { phone } })
  }

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(lang === 'de' ? 'de-DE' : lang === 'es' ? 'es-PA' : 'en-US', {
      day: '2-digit',
      month: '2-digit'
    })

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">{t(lang, 'gastcheck.title')}</h1>
        <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
      </header>

      <p className="text-sm text-diabla-muted">{t(lang, 'gastcheck.intro')}</p>

      <input
        value={phone}
        onChange={(e) => { setPhone(e.target.value); setHits(null); setTooShort(false) }}
        onKeyDown={(e) => { if (e.key === 'Enter') check() }}
        placeholder="z. B. +507 6xxx xxxx"
        inputMode="tel"
        className="mt-3 w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm"
      />

      <button
        type="button"
        onClick={check}
        disabled={checking || phone.trim().length === 0}
        className="mt-3 w-full rounded-lg bg-diabla-gold py-2.5 font-semibold text-diabla-bg disabled:opacity-50"
      >
        {checking ? t(lang, 'gastcheck.checking') : t(lang, 'gastcheck.check')}
      </button>

      {error && <p className="mt-3 text-sm text-diabla-red">{error}</p>}
      {tooShort && <p className="mt-3 text-xs text-diabla-muted">{t(lang, 'gastcheck.tooShort')}</p>}

      {hits && hits.length > 0 && (
        <>
          <div className="mt-4 rounded-lg border border-diabla-gold/40 bg-diabla-gold/10 p-3 text-sm">
            {t(lang, 'gastcheck.alsoRatedBy', { name: hits[0].created_by_name ?? '—' })}
            {hits.length > 1 && (
              <div className="mt-1 text-xs text-diabla-muted">
                {t(lang, 'gastcheck.alsoRatedByMore', { count: String(hits.length - 1) })} ({hits.slice(1).map((h) => formatDate(h.created_at)).join(', ')})
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={continueToNewRating}
            className="mt-3 w-full rounded-lg border border-diabla-gold py-2.5 text-sm font-semibold text-diabla-gold"
          >
            {t(lang, 'gastcheck.continueButton')}
          </button>
        </>
      )}

      {hits && hits.length === 0 && (
        <>
          <p className="mt-4 text-xs text-diabla-muted">{t(lang, 'gastcheck.notFound')}</p>
          <button
            type="button"
            onClick={continueToNewRating}
            className="mt-3 w-full rounded-lg border border-diabla-gold py-2.5 text-sm font-semibold text-diabla-gold"
          >
            {t(lang, 'gastcheck.continueButton')}
          </button>
        </>
      )}
    </div>
  )
}
