import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Diablito from '../components/icons/Diablito'
import Engelchen from '../components/icons/Engelchen'
import { coachingTipForScores } from '../lib/coaching'
import {
  DEFAULT_TERMINOLOGY,
  fetchRatingDetail,
  fetchVenue,
  getSignedRatingPhotoUrl,
  getSignedVoiceNoteUrl,
  guestDisplayName,
  updateRatingFlagStatus,
  type RatingDetail,
  type RatingFlagStatus,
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

function flagStatusLabel(status: RatingFlagStatus, lang: Lang): string {
  if (status === 'unauffaellig') return t(lang, 'bewertungDetail.flagStatus.unauffaellig')
  if (status === 'eskaliert') return t(lang, 'bewertungDetail.flagStatus.eskaliert')
  return t(lang, 'bewertungDetail.flagStatus.offen')
}

export default function BewertungDetail() {
  const { id } = useParams()
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const isAdmin = profile?.role === 'manager' || profile?.role === 'inhaber'
  const [detail, setDetail] = useState<RatingDetail | null>(null)
  const [tc, setTc] = useState<TerminologyConfig>(DEFAULT_TERMINOLOGY)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [audioSrc, setAudioSrc] = useState<string | null>(null)
  const [photoSrc, setPhotoSrc] = useState<string | null>(null)
  const [resolvingFlag, setResolvingFlag] = useState(false)

  // Kurzkorrektur-Fenster: wer selbst im Affekt geflaggt hat, soll das kurz danach ohne Admin-Umweg
  // zuruecknehmen koennen – reduziert Reibung und das Risiko, dass ein genervter Moment ein Flag
  // staehen laesst, das eigentlich niemand so gemeint hat. 15 Minuten ab Erfassung, nur fuer die
  // eigene Bewertung und nur solange das Flag noch "offen" ist; Admins haben ohnehin die vollen
  // Resolve-Buttons weiter unten, daher hier bewusst nur fuer Nicht-Admins sichtbar.
  const SELF_CORRECT_WINDOW_MS = 15 * 60 * 1000
  const canSelfCorrect =
    !isAdmin &&
    !!detail?.flag &&
    detail.flag.status === 'offen' &&
    !!profile &&
    detail.created_by === profile.id &&
    Date.now() - new Date(detail.created_at).getTime() < SELF_CORRECT_WINDOW_MS

  const resolveFlag = async (status: RatingFlagStatus) => {
    if (!detail?.flag || !profile) return
    setResolvingFlag(true)
    setError(null)
    try {
      await updateRatingFlagStatus(detail.flag.id, status, profile.id)
      setDetail((d) => (d && d.flag ? { ...d, flag: { ...d.flag, status } } : d))
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'bewertungDetail.flagUpdateError'))
    } finally {
      setResolvingFlag(false)
    }
  }

  useEffect(() => {
    if (!id) return
    setLoading(true)
    fetchRatingDetail(id)
      .then((d) => {
        setDetail(d)
        if (d) {
          fetchVenue(d.venue_id).then((v) => setTc(v?.terminology ?? DEFAULT_TERMINOLOGY)).catch(() => {})
          if (d.audio_url) getSignedVoiceNoteUrl(d.audio_url).then(setAudioSrc).catch(() => setAudioSrc(null))
          if (d.photo_url) getSignedRatingPhotoUrl(d.photo_url).then(setPhotoSrc).catch(() => setPhotoSrc(null))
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
          {photoSrc && (
            <a href={photoSrc} target="_blank" rel="noreferrer" className="mt-3 block">
              <img src={photoSrc} alt="" className="max-h-80 w-full rounded-xl object-contain" />
            </a>
          )}

          {detail.flag && (
            <div
              className={`mt-4 rounded-xl border p-3 text-sm ${
                detail.flag.reason === 'problem'
                  ? 'border-diabla-red/40 bg-diabla-red/10'
                  : 'border-diabla-gold/40 bg-diabla-gold/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <span>{t(lang, detail.flag.reason === 'problem' ? 'bewertungDetail.flagProblem' : 'bewertungDetail.flagSuper')}</span>
                <span className="text-xs text-diabla-muted">{flagStatusLabel(detail.flag.status, lang)}</span>
              </div>
              {detail.flag.reason === 'problem' && (
                <p className="mt-2 border-t border-diabla-red/20 pt-2 text-xs text-diabla-muted">
                  {coachingTipForScores(detail.scores, lang)}
                </p>
              )}
              {canSelfCorrect && (
                <div className="mt-2 border-t border-diabla-outline/20 pt-2">
                  <button
                    type="button"
                    disabled={resolvingFlag}
                    onClick={() => resolveFlag('unauffaellig')}
                    className="w-full rounded-lg border border-diabla-outline py-1.5 text-xs disabled:opacity-50"
                  >
                    {resolvingFlag ? t(lang, 'bewertungDetail.resolving') : t(lang, 'bewertungDetail.selfCorrect')}
                  </button>
                  <p className="mt-1 text-center text-[10px] text-diabla-muted">{t(lang, 'bewertungDetail.selfCorrectHint')}</p>
                </div>
              )}
              {isAdmin && detail.flag.status === 'offen' && (
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    disabled={resolvingFlag}
                    onClick={() => resolveFlag('unauffaellig')}
                    className="flex-1 rounded-lg border border-diabla-outline py-1.5 text-xs disabled:opacity-50"
                  >
                    {resolvingFlag ? t(lang, 'bewertungDetail.resolving') : t(lang, 'bewertungDetail.resolveUnauffaellig')}
                  </button>
                  <button
                    type="button"
                    disabled={resolvingFlag}
                    onClick={() => resolveFlag('eskaliert')}
                    className="flex-1 rounded-lg bg-diabla-red py-1.5 text-xs font-semibold disabled:opacity-50"
                  >
                    {resolvingFlag ? t(lang, 'bewertungDetail.resolving') : t(lang, 'bewertungDetail.resolveEskaliert')}
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
