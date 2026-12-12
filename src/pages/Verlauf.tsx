import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Diablito from '../components/icons/Diablito'
import Engelchen from '../components/icons/Engelchen'
import {
  DEFAULT_TERMINOLOGY,
  fetchRatings,
  fetchVenue,
  guestDisplayName,
  type RatingListItem,
  type TerminologyConfig
} from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { normalizeLang, t, terminology } from '../lib/i18n'

const LOCALE_BY_LANG = { de: 'de-DE', en: 'en-US', es: 'es-PA' } as const

export default function Verlauf() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const [seasonal, setSeasonal] = useState(false)
  const [entries, setEntries] = useState<RatingListItem[]>([])
  const [tc, setTc] = useState<TerminologyConfig>(DEFAULT_TERMINOLOGY)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!profile) return
    setLoading(true)
    Promise.all([fetchRatings(profile.venue_id), fetchVenue(profile.venue_id)])
      .then(([data, venue]) => {
        setEntries(data)
        setTc(venue?.terminology ?? DEFAULT_TERMINOLOGY)
      })
      .catch((err) => setError(err instanceof Error ? err.message : t(lang, 'verlauf.loadError')))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile])

  return (
    <div className={`mx-auto max-w-md p-5 ${seasonal ? 'halloween' : ''}`}>
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">{t(lang, 'nav.verlauf')}</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSeasonal((v) => !v)}
            className={`rounded-full border px-2.5 py-1 text-xs ${seasonal ? 'border-diabla-gold text-diabla-gold' : 'border-diabla-outline text-diabla-muted'}`}
          >
            {seasonal ? t(lang, 'verlauf.skinOn') : t(lang, 'verlauf.skinOff')}
          </button>
          <Link to="/gaeste" aria-label={t(lang, 'nav.gaeste')} className="rounded-full border border-diabla-outline px-2.5 py-1">
            👥
          </Link>
          <Link to="/hilfe" aria-label={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2.5 py-1">
            ❔
          </Link>
          <Link to="/schichtuebergabe" aria-label={t(lang, 'nav.schichtuebergabe')} className="rounded-full border border-diabla-outline px-2.5 py-1">
            📋
          </Link>
          <Link to="/neue-bewertung" aria-label={t(lang, 'nav.neueBewertung')} className="rounded-full bg-diabla-gold px-2.5 py-1 text-diabla-bg">
            +
          </Link>
        </div>
      </header>

      {loading && <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>}
      {error && <p className="mt-4 text-sm text-diabla-red">{error}</p>}
      {!loading && !error && entries.length === 0 && (
        <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'verlauf.empty')}</p>
      )}

      <ul className="mt-2 space-y-2">
        {entries.map((e) => {
          const Icon = e.top_score?.polarity === 'teufel' ? Diablito : Engelchen
          const time = new Date(e.created_at).toLocaleTimeString(LOCALE_BY_LANG[lang], { hour: '2-digit', minute: '2-digit' })
          const guestName = guestDisplayName({ name: e.guest_name, nickname: e.guest_nickname })
          return (
            <li key={e.id}>
              <Link
                to={`/bewertung/${e.id}`}
                className="row-card flex items-center justify-between rounded-xl border border-diabla-outline/40 p-3"
              >
                <div>
                  <div className="text-sm font-medium">
                    {guestName ?? e.table_ref ?? terminology.noTable(lang, tc)}
                  </div>
                  <div className="text-xs text-diabla-muted">
                    {guestName && e.table_ref ? `${e.table_ref} · ` : ''}{time}
                  </div>
                </div>
                {e.top_score && (
                  <div
                    className={`score-badge ${e.top_score.polarity} flex items-center gap-1 rounded-full border border-diabla-outline/40 px-2 py-1`}
                  >
                    <Icon filled size={14} />
                    <span className="text-xs">×{e.top_score.magnitude}</span>
                  </div>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
