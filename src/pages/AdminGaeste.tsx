import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  deleteGuestPseudonymized,
  fetchGuestsWithActivity,
  guestDisplayName,
  updateGuest,
  type GuestWithActivity
} from '../lib/supabase'
import { normalizeLang, t } from '../lib/i18n'

const LOCALE_BY_LANG = { de: 'de-DE', en: 'en-US', es: 'es-PA' } as const

type Filter = 'all' | 'active' | 'archived' | 'stale'

/** "Lange nicht gesehen": keine Bewertung seit mind. 6 Monaten (oder nie eine). */
const STALE_MONTHS = 6

function monthsSince(iso: string): number {
  const diffMs = Date.now() - new Date(iso).getTime()
  return diffMs / (1000 * 60 * 60 * 24 * 30)
}

export default function AdminGaeste() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const isAdmin = profile?.role === 'manager' || profile?.role === 'inhaber'

  const [guests, setGuests] = useState<GuestWithActivity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('stale')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const load = () => {
    if (!profile) return
    setLoading(true)
    setError(null)
    fetchGuestsWithActivity(profile.venue_id, { includeInactive: true })
      .then(setGuests)
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [profile?.venue_id])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let rows = guests
    if (filter === 'active') rows = rows.filter((g) => g.is_active)
    else if (filter === 'archived') rows = rows.filter((g) => !g.is_active)
    else if (filter === 'stale') {
      rows = rows.filter((g) => g.is_active && (!g.last_rating_at || monthsSince(g.last_rating_at) >= STALE_MONTHS))
    }
    if (q) {
      rows = rows.filter(
        (g) =>
          (g.name?.toLowerCase().includes(q) ?? false) ||
          (g.nickname?.toLowerCase().includes(q) ?? false) ||
          (g.description?.toLowerCase().includes(q) ?? false)
      )
    }
    // Älteste Aktivität zuerst – wer am längsten nichts von sich hören ließ, steht oben
    // und ist damit der naheliegendste Kandidat zum Archivieren.
    return [...rows].sort((a, b) => {
      const aTime = a.last_rating_at ? new Date(a.last_rating_at).getTime() : 0
      const bTime = b.last_rating_at ? new Date(b.last_rating_at).getTime() : 0
      return aTime - bTime
    })
  }, [guests, query, filter])

  const toggleActive = async (g: GuestWithActivity) => {
    setBusyId(g.id)
    setError(null)
    try {
      await updateGuest(g.id, { is_active: !g.is_active })
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'adminGaeste.actionError'))
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (g: GuestWithActivity) => {
    setBusyId(g.id)
    setError(null)
    try {
      await deleteGuestPseudonymized(g.id)
      setConfirmDeleteId(null)
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'adminGaeste.deleteError'))
    } finally {
      setBusyId(null)
    }
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md p-5">
        <header className="flex items-center justify-between py-3">
          <h1 className="text-lg font-semibold">{t(lang, 'adminGaeste.title')}</h1>
          <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </header>
        <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'categories.noAccess')}</p>
      </div>
    )
  }

  const filters: { id: Filter; label: string }[] = [
    { id: 'stale', label: t(lang, 'adminGaeste.filterStale') },
    { id: 'active', label: t(lang, 'adminGaeste.filterActive') },
    { id: 'archived', label: t(lang, 'adminGaeste.filterArchived') },
    { id: 'all', label: t(lang, 'adminGaeste.filterAll') }
  ]

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">{t(lang, 'adminGaeste.title')}</h1>
          <Link to="/admin" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Link to="/hilfe#admin-gaeste" aria-label={t(lang, 'nav.hilfe')} title={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
        </div>
      </header>

      <p className="text-xs leading-relaxed text-diabla-muted">{t(lang, 'adminGaeste.hint')}</p>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t(lang, 'adminGaeste.searchPlaceholder')}
        className="mt-3 w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm"
      />

      <div className="mt-2 flex flex-wrap gap-1.5">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-full border px-2.5 py-1 text-xs ${
              filter === f.id ? 'border-diabla-gold text-diabla-gold' : 'border-diabla-outline text-diabla-muted'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filter === 'stale' && (
        <p className="mt-1.5 text-[11px] text-diabla-muted">{t(lang, 'adminGaeste.sortLastSeen')}</p>
      )}

      {error && <p className="mt-3 text-sm text-diabla-red">{error}</p>}
      {loading && <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>}
      {!loading && filtered.length === 0 && <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'adminGaeste.empty')}</p>}

      <ul className="mt-3 space-y-2">
        {filtered.map((g) => {
          const isBusy = busyId === g.id
          const stale = g.is_active && (!g.last_rating_at || monthsSince(g.last_rating_at) >= STALE_MONTHS)
          return (
            <li key={g.id} className={`rounded-xl border border-diabla-outline/40 p-3 ${!g.is_active ? 'opacity-50' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <Link to={`/gast/${g.id}`} className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
                    {guestDisplayName(g) ?? t(lang, 'adminGaeste.unnamedFallback')}
                    {!g.is_active && (
                      <span className="rounded-full border border-diabla-outline px-1.5 py-0.5 text-[10px] text-diabla-muted">
                        {t(lang, 'guestProfil.archivedBadge')}
                      </span>
                    )}
                    {stale && (
                      <span className="rounded-full border border-diabla-red/40 px-1.5 py-0.5 text-[10px] text-diabla-red">
                        {t(lang, 'adminGaeste.staleBadge', { months: String(STALE_MONTHS) })}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 line-clamp-1 text-xs text-diabla-muted">
                    {g.description || t(lang, 'guests.noDescription')}
                  </div>
                  <div className="mt-1 text-[11px] text-diabla-muted">
                    {g.last_rating_at
                      ? t(lang, 'adminGaeste.lastSeenLabel', {
                          date: new Date(g.last_rating_at).toLocaleDateString(LOCALE_BY_LANG[lang], { day: '2-digit', month: '2-digit', year: 'numeric' })
                        })
                      : t(lang, 'adminGaeste.lastSeenNever')}
                    {' · '}
                    {t(lang, 'adminGaeste.ratingCountLabel', { count: String(g.rating_count) })}
                  </div>
                </Link>
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5 border-t border-diabla-outline/30 pt-2">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => toggleActive(g)}
                  className="rounded-lg border border-diabla-outline px-2 py-1 text-xs text-diabla-muted disabled:opacity-50"
                >
                  {g.is_active ? t(lang, 'adminGaeste.archiveButton') : t(lang, 'adminGaeste.reactivateButton')}
                </button>

                {confirmDeleteId === g.id ? (
                  <div className="mt-2 w-full rounded-lg border border-diabla-red/50 bg-diabla-red/10 p-2.5">
                    <p className="text-xs font-semibold text-diabla-red">{t(lang, 'adminGaeste.deleteConfirmTitle')}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-diabla-muted">
                      {t(lang, 'adminGaeste.deleteConfirmBody', { count: String(g.rating_count) })}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="flex-1 rounded-lg border border-diabla-outline py-1.5 text-xs text-diabla-muted"
                      >
                        {t(lang, 'categories.cancel')}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(g)}
                        className="flex-1 rounded-lg bg-diabla-red py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                      >
                        {isBusy ? '…' : t(lang, 'adminGaeste.deleteConfirmButton')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setConfirmDeleteId(g.id)}
                    className="rounded-lg border border-diabla-red/40 px-2 py-1 text-xs text-diabla-red disabled:opacity-50"
                  >
                    {t(lang, 'adminGaeste.deleteButton')}
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
