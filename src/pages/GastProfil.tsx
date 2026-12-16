import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  computeRatingFlag,
  DEFAULT_SCORING_CONFIG,
  DEFAULT_TERMINOLOGY,
  deleteGuestPseudonymized,
  fetchGuest,
  fetchRatingsForGuest,
  fetchVenue,
  updateGuest,
  type Guest,
  type RatingSummaryItem,
  type ScoringConfig,
  type TerminologyConfig
} from '../lib/supabase'
import { normalizeLang, t, terminology } from '../lib/i18n'

const LOCALE_BY_LANG = { de: 'de-DE', en: 'en-US', es: 'es-PA' } as const

export default function GastProfil() {
  const { id } = useParams()
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const isAdmin = profile?.role === 'manager' || profile?.role === 'inhaber'
  const navigate = useNavigate()

  const [guest, setGuest] = useState<Guest | null>(null)
  const [ratings, setRatings] = useState<RatingSummaryItem[]>([])
  const [scoring, setScoring] = useState<ScoringConfig>(DEFAULT_SCORING_CONFIG)
  const [tc, setTc] = useState<TerminologyConfig>(DEFAULT_TERMINOLOGY)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [nickname, setNickname] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [archiving, setArchiving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = () => {
    if (!id || !profile) return
    setLoading(true)
    Promise.all([fetchGuest(id), fetchRatingsForGuest(id), fetchVenue(profile.venue_id)])
      .then(([g, r, venue]) => {
        setGuest(g)
        setRatings(r)
        setScoring(venue?.scoring_config ?? DEFAULT_SCORING_CONFIG)
        setTc(venue?.terminology ?? DEFAULT_TERMINOLOGY)
        if (g) {
          setName(g.name ?? '')
          setNickname(g.nickname ?? '')
          setDescription(g.description ?? '')
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [id, profile?.venue_id])

  const handleSave = async () => {
    if (!id) return
    setSaving(true)
    setSaved(false)
    setError(null)
    try {
      await updateGuest(id, {
        name: name.trim() || null,
        nickname: nickname.trim() || null,
        description: description.trim() || null
      })
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async () => {
    if (!id || !guest) return
    setArchiving(true)
    setError(null)
    try {
      await updateGuest(id, { is_active: !guest.is_active })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setArchiving(false)
    }
  }

  const handleDelete = async () => {
    if (!id) return
    setDeleting(true)
    setError(null)
    try {
      await deleteGuestPseudonymized(id)
      navigate('/gaeste')
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'guestProfil.deleteError'))
      setDeleting(false)
    }
  }

  const flagged = ratings.map((r) => ({ rating: r, flag: computeRatingFlag(r.scores, scoring) }))
  const problemCount = flagged.filter((x) => x.flag === 'problem').length
  const superCount = flagged.filter((x) => x.flag === 'super').length

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="flex items-center justify-between py-3">
        <h1 className="flex items-center gap-1.5 text-lg font-semibold">
          {t(lang, 'guestProfil.title')}
          {guest && !guest.is_active && (
            <span className="rounded-full border border-diabla-outline px-1.5 py-0.5 text-[10px] font-normal text-diabla-muted">
              {t(lang, 'guestProfil.archivedBadge')}
            </span>
          )}
        </h1>
        <Link to="/gaeste" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
      </header>

      {loading && <p className="text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>}
      {error && <p className="text-sm text-diabla-red">{error}</p>}
      {!loading && !guest && <p className="text-sm text-diabla-muted">{t(lang, 'guestProfil.notFound')}</p>}

      {guest && (
        <>
          <div className="space-y-2">
            <div>
              <label className="text-xs text-diabla-muted">{t(lang, 'guestProfil.nameLabel')}</label>
              <input value={name} onChange={(e) => { setName(e.target.value); setSaved(false) }} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-1.5 text-sm" />
            </div>
            <div>
              <label className="text-xs text-diabla-muted">{t(lang, 'guestProfil.nicknameLabel')}</label>
              <input value={nickname} onChange={(e) => { setNickname(e.target.value); setSaved(false) }} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-1.5 text-sm" />
            </div>
            <div>
              <label className="text-xs text-diabla-muted">{t(lang, 'guestProfil.descriptionLabel')}</label>
              <textarea value={description} onChange={(e) => { setDescription(e.target.value); setSaved(false) }} rows={3} className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-1.5 text-sm" />
            </div>
            <p className="text-xs text-diabla-muted">{t(lang, 'guests.privacyHint')}</p>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="w-full rounded-lg bg-diabla-gold py-2 text-sm font-semibold text-diabla-bg disabled:opacity-50"
            >
              {saving ? '…' : saved ? t(lang, 'guestProfil.saved') : t(lang, 'guestProfil.save')}
            </button>

            <button
              type="button"
              onClick={handleToggleActive}
              disabled={archiving}
              className="w-full rounded-lg border border-diabla-outline py-2 text-sm text-diabla-muted disabled:opacity-50"
            >
              {archiving ? '…' : guest.is_active ? t(lang, 'guestProfil.deactivate') : t(lang, 'guestProfil.reactivate')}
            </button>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-diabla-outline/40 p-3 text-center">
              <div className="text-xs text-diabla-muted">{t(lang, 'schicht.ratings')}</div>
              <div className="mt-1 text-xl font-semibold">{ratings.length}</div>
            </div>
            <div className="rounded-xl border border-diabla-red/40 bg-diabla-red/10 p-3 text-center">
              <div className="text-xs text-diabla-muted">{t(lang, 'schicht.problemGuests')}</div>
              <div className="mt-1 text-xl font-semibold">{problemCount}</div>
            </div>
            <div className="rounded-xl border border-diabla-gold/40 bg-diabla-gold/10 p-3 text-center">
              <div className="text-xs text-diabla-muted">{t(lang, 'schicht.dreamGuest')}</div>
              <div className="mt-1 text-xl font-semibold">{superCount}</div>
            </div>
          </div>

          <h2 className="mt-5 text-sm font-semibold text-diabla-muted">{t(lang, 'guestProfil.historyHeading')}</h2>
          {ratings.length === 0 ? (
            <p className="mt-2 text-sm text-diabla-muted">{t(lang, 'guestProfil.noRatings')}</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {flagged.map(({ rating, flag }) => (
                <li key={rating.id}>
                  <Link to={`/bewertung/${rating.id}`} className="flex items-center justify-between rounded-xl border border-diabla-outline/40 p-3 text-sm">
                    <div>
                      <div className="font-medium">{rating.table_ref || terminology.noTable(lang, tc)}</div>
                      <div className="text-xs text-diabla-muted">
                        {new Date(rating.created_at).toLocaleString(LOCALE_BY_LANG[lang], { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    {flag && <span>{flag === 'problem' ? '😈' : '😇'}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {isAdmin && (
            <div className="mt-6 border-t border-diabla-outline/30 pt-4">
              <p className="mb-2 text-[11px] text-diabla-muted">{t(lang, 'guestProfil.adminOnlyHint')}</p>
              {confirmDelete ? (
                <div className="rounded-lg border border-diabla-red/50 bg-diabla-red/10 p-3">
                  <p className="text-xs font-semibold text-diabla-red">{t(lang, 'guestProfil.deleteConfirmTitle')}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-diabla-muted">
                    {t(lang, 'guestProfil.deleteConfirmBody', { count: String(ratings.length) })}
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="flex-1 rounded-lg border border-diabla-outline py-1.5 text-xs text-diabla-muted"
                    >
                      {t(lang, 'categories.cancel')}
                    </button>
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={handleDelete}
                      className="flex-1 rounded-lg bg-diabla-red py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                    >
                      {deleting ? '…' : t(lang, 'guestProfil.deleteConfirmButton')}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="w-full rounded-lg border border-diabla-red/40 py-2 text-sm text-diabla-red"
                >
                  {t(lang, 'guestProfil.deleteButton')}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
