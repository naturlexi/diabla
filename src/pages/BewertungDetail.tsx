import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Diablito from '../components/icons/Diablito'
import Engelchen from '../components/icons/Engelchen'
import {
  DEFAULT_TERMINOLOGY,
  fetchRatingDetail,
  fetchVenue,
  getSignedVoiceNoteUrl,
  guestDisplayName,
  type RatingDetail,
  type TerminologyConfig
} from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { normalizeLang, t, terminology, type Lang } from '../lib/i18n'

const LOCALE_BY_LANG = { de: 'de-DE', en: 'en-US', es: 'es-PA' } as const

function categoryLabel(c: { label_de: string; label_en: string; label_es: string }, lang: Lang) {
  if (lang === 'en') return c.label_en
  if (lang === 'es') return c.label_es
  return c.label_de
}

export default function BewertungDetail() {
  const { id } = useParams()
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const [detail, setDetail] = useState<RatingDetail | null>(null)
  const [tc, setTc] = useState<TerminologyConfig>(DEFAULT_TERMINOLOGY)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [audioSrc, setAudioSrc] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    fetchRatingDetail(id)
      .then((d) => {
        setDetail(d)
        if (d) {
          fetchVenue(d.venue_id).then((v) => setTc(v?.terminology ?? DEFAULT_TERMINOLOGY)).catch(() => {})
          if (d.audio_url) getSignedVoiceNoteUrl(d.audio_url).then(setAudioSrc).catch(() => setAudioSrc(null))
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : t(lang, 'bewertungDetail.loadError')))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">{t(lang, 'bewertungDetail.title')}</h1>
        <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
      </header>

      {loading && <p className="text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>}
      {error && <p className="text-sm text-diabla-red">{error}</p>}
      {!loading && !error && !detail && <p className="text-sm text-diabla-muted">{t(lang, 'bewertungDetail.notFound')}</p>}

      {detail && (
        <>
          {detail.guest_id && (
            <Link
              to={`/gast/${detail.guest_id}`}
              className="mb-1 block text-sm font-medium text-diabla-gold"
            >
              👤 {guestDisplayName({ name: detail.guest_name, nickname: detail.guest_nickname }) ?? t(lang, 'guestProfil.unnamed')}
            </Link>
          )}
          <div className="flex items-center justify-between">
            <div className="text-sm text-diabla-muted">
              {detail.table_ref || terminology.noTable(lang, tc)} ·{' '}
              {new Date(detail.created_at).toLocaleString(LOCALE_BY_LANG[lang], { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
            </div>
            {detail.created_by_name && (
              <div className="rounded-full border border-diabla-outline/40 px-2.5 py-1 text-xs text-diabla-muted">
                {t(lang, 'bewertungDetail.by', { name: detail.created_by_name })}
              </div>
            )}
          </div>

          {detail.scores.length === 0 ? (
            <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'bewertungDetail.noScores')}</p>
          ) : (
            <ul className="mt-4 divide-y divide-diabla-outline/30 rounded-xl border border-diabla-outline/40 px-3">
              {detail.scores.map((c) => {
                const Icon = c.polarity === 'teufel' ? Diablito : Engelchen
                return (
                  <li key={c.category_key} className="flex items-center justify-between py-2 text-sm">
                    <span>{categoryLabel(c, lang)}</span>
                    <div className="flex gap-1">
                      {Array.from({ length: c.magnitude }).map((_, i) => (
                        <Icon key={i} filled size={14} />
                      ))}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          {detail.comment && <p className="mt-4 text-sm text-diabla-muted">{detail.comment}</p>}

          {audioSrc && <audio controls src={audioSrc} className="mt-3 w-full" />}
        </>
      )}
    </div>
  )
}
