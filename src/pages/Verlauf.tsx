import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Diablito from '../components/icons/Diablito'
import Engelchen from '../components/icons/Engelchen'
import {
  DEFAULT_FEATURES,
  DEFAULT_TERMINOLOGY,
  fetchRatings,
  fetchVenue,
  guestDisplayName,
  venueAssetPublicUrl,
  type FeatureFlags,
  type RatingListItem,
  type TerminologyConfig
} from '../lib/supabase'
import { flushQueue, getQueueCount } from '../lib/offlineQueue'
import { useAuth } from '../context/AuthContext'
import { normalizeLang, t, terminology } from '../lib/i18n'

const LOCALE_BY_LANG = { de: 'de-DE', en: 'en-US', es: 'es-PA' } as const

export default function Verlauf() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const [entries, setEntries] = useState<RatingListItem[]>([])
  const [tc, setTc] = useState<TerminologyConfig>(DEFAULT_TERMINOLOGY)
  const [features, setFeatures] = useState<FeatureFlags>(DEFAULT_FEATURES)
  const [heroImagePath, setHeroImagePath] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pendingCount, setPendingCount] = useState(0)
  const [syncing, setSyncing] = useState(false)

  useEffect(() => {
    if (!profile) return
    setLoading(true)
    Promise.all([fetchRatings(profile.venue_id), fetchVenue(profile.venue_id)])
      .then(([data, venue]) => {
        setEntries(data)
        setTc(venue?.terminology ?? DEFAULT_TERMINOLOGY)
        setFeatures(venue?.features ?? DEFAULT_FEATURES)
        setHeroImagePath(venue?.branding?.hero_image_path ?? null)
      })
      .catch((err) => setError(err instanceof Error ? err.message : t(lang, 'verlauf.loadError')))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile])

  useEffect(() => {
    setPendingCount(getQueueCount())
    const onOnline = () => setPendingCount(getQueueCount())
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [])

  const handleSyncNow = async () => {
    setSyncing(true)
    try {
      await flushQueue()
    } finally {
      setPendingCount(getQueueCount())
      setSyncing(false)
    }
  }

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <h1 className="text-lg font-semibold">{t(lang, 'nav.verlauf')}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Link to="/profil" aria-label={t(lang, 'nav.profil')} title={t(lang, 'nav.profil')} className="rounded-full border border-diabla-outline px-2.5 py-1">
            👤
          </Link>
          <Link to="/gaeste" aria-label={t(lang, 'nav.gaeste')} title={t(lang, 'nav.gaeste')} className="rounded-full border border-diabla-outline px-2.5 py-1">
            👥
          </Link>
          <Link to="/gast-check" aria-label={t(lang, 'nav.gastCheck')} title={t(lang, 'nav.gastCheck')} className="rounded-full border border-diabla-outline px-2.5 py-1">
            📞
          </Link>
          <Link to="/dashboard" aria-label="Dashboard" title="Dashboard" className="rounded-full border border-diabla-outline px-2.5 py-1">
            📈
          </Link>
          <Link to="/hilfe" aria-label={t(lang, 'nav.hilfe')} title={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2.5 py-1">
            ❔
          </Link>
          {features.shift_handover && (
            <Link to="/schichtuebergabe" aria-label={t(lang, 'nav.schichtuebergabe')} title={t(lang, 'nav.schichtuebergabe')} className="rounded-full border border-diabla-outline px-2.5 py-1">
              📋
            </Link>
          )}
          <Link to="/neue-bewertung" aria-label={t(lang, 'nav.neueBewertung')} title={t(lang, 'nav.neueBewertung')} className="rounded-full bg-diabla-gold px-2.5 py-1 text-diabla-bg">
            +
          </Link>
        </div>
      </header>

      {/* Optionales Marken-Banner (Admin -> Branding): bewusst HIER statt auf der Login-Seite, die
          noch vor der Venue-Zuordnung läuft (E-Mail-Login) – das ist der Bildschirm, den das Team
          nach dem Einloggen jeden Tag zuerst sieht. */}
      {heroImagePath && (
        <img
          src={venueAssetPublicUrl(heroImagePath)}
          alt=""
          className="mb-3 h-28 w-full rounded-xl border border-diabla-outline/40 object-cover"
        />
      )}

      {/* Prominenter Einstieg für den Ernstfall "Gast steht schon vor mir": bewusst ein grosser,
          eigener Button statt nur das kleine 📞-Icon oben im Header – an der Tuer/am Tisch zaehlt
          jede Sekunde, das darf nicht hinter einer Icon-Leiste versteckt sein. */}
      <Link
        to="/gast-check"
        className="mb-3 flex items-center gap-3 rounded-xl border border-diabla-gold/40 bg-diabla-gold/10 p-3"
      >
        <span className="text-2xl" aria-hidden="true">📞</span>
        <div className="flex-1">
          <div className="text-sm font-semibold text-diabla-gold">{t(lang, 'verlauf.gastCheckCtaTitle')}</div>
          <div className="text-xs text-diabla-muted">{t(lang, 'verlauf.gastCheckCtaHint')}</div>
        </div>
        <span className="text-diabla-gold" aria-hidden="true">→</span>
      </Link>

      {pendingCount > 0 && (
        <div className="mb-3 flex items-center justify-between rounded-xl border border-diabla-gold/40 bg-diabla-gold/10 px-3 py-2 text-sm">
          <span>📴 {t(lang, 'verlauf.pendingSync', { count: String(pendingCount) })}</span>
          <button
            type="button"
            onClick={handleSyncNow}
            disabled={syncing}
            className="rounded-full border border-diabla-gold px-2.5 py-1 text-xs text-diabla-gold disabled:opacity-50"
          >
            {syncing ? t(lang, 'verlauf.syncing') : t(lang, 'verlauf.syncNow')}
          </button>
        </div>
      )}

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
                  <div className="flex items-center gap-1.5 text-sm font-medium">
                    {guestName ?? e.table_ref ?? terminology.noTable(lang, tc)}
                    {e.is_demo && (
                      <span className="rounded-full border border-diabla-gold/50 px-1.5 py-0.5 text-[10px] font-semibold text-diabla-gold">
                        {t(lang, 'demo.badge')}
                      </span>
                    )}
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
