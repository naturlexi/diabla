import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { fetchGuests, guestDisplayName, type Guest } from '../lib/supabase'
import { normalizeLang, t } from '../lib/i18n'

export default function Gaeste() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)

  const [guests, setGuests] = useState<Guest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!profile) return
    setLoading(true)
    fetchGuests(profile.venue_id)
      .then(setGuests)
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false))
  }, [profile?.venue_id])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return guests
    // Beschreibung mitdurchsuchen: namenlose Profile (reines Erkennungsmerkmal, z. B. für
    // Laufkundschaft ohne Telefonnummer) sind sonst über die Gästeliste nicht auffindbar.
    return guests.filter(
      (g) =>
        (g.name?.toLowerCase().includes(q) ?? false) ||
        (g.nickname?.toLowerCase().includes(q) ?? false) ||
        (g.description?.toLowerCase().includes(q) ?? false)
    )
  }, [guests, query])

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">{t(lang, 'guests.title')}</h1>
          <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Link to="/hilfe#gaeste" aria-label={t(lang, 'nav.hilfe')} title={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
        </div>
      </header>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t(lang, 'guests.searchPlaceholder')}
        className="w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm"
      />

      {loading && <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>}
      {error && <p className="mt-4 text-sm text-diabla-red">{error}</p>}
      {!loading && guests.length === 0 && <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'guests.noneYet')}</p>}

      <ul className="mt-3 space-y-2">
        {filtered.map((g) => (
          <li key={g.id}>
            <Link to={`/gast/${g.id}`} className="block rounded-xl border border-diabla-outline/40 p-3">
              <div className="flex items-center gap-1.5 text-sm font-medium">
                {guestDisplayName(g) ?? t(lang, 'guestProfil.unnamed')}
                {g.is_demo && (
                  <span className="rounded-full border border-diabla-gold/50 px-1.5 py-0.5 text-[10px] font-semibold text-diabla-gold">
                    {t(lang, 'demo.badge')}
                  </span>
                )}
              </div>
              <div className="mt-0.5 line-clamp-1 text-xs text-diabla-muted">
                {g.description || t(lang, 'guests.noDescription')}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
