import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { DEFAULT_FEATURES, DEFAULT_TERMINOLOGY, fetchVenue, type FeatureFlags, type TerminologyConfig } from '../lib/supabase'
import { normalizeLang, t, terminology } from '../lib/i18n'

interface Tile {
  to: string
  icon: string
  title: string
  desc: string
}

function TileLink({ tile }: { tile: Tile }) {
  return (
    <Link
      to={tile.to}
      className="flex flex-col gap-1 rounded-xl border border-diabla-outline/40 p-3 hover:border-diabla-gold/60"
    >
      <span className="text-2xl">{tile.icon}</span>
      <span className="text-sm font-semibold">{tile.title}</span>
      <span className="text-xs leading-snug text-diabla-muted">{tile.desc}</span>
    </Link>
  )
}

function Group({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="mt-6 first:mt-2">
      <h2 className="mb-2 text-sm font-semibold text-diabla-muted">{heading}</h2>
      <div className="grid grid-cols-2 gap-3 [&>*:only-child]:col-span-2">{children}</div>
    </section>
  )
}

export default function AdminHome() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const isAdmin = profile?.role === 'manager' || profile?.role === 'inhaber'

  const [tc, setTc] = useState<TerminologyConfig>(DEFAULT_TERMINOLOGY)
  const [features, setFeatures] = useState<FeatureFlags>(DEFAULT_FEATURES)

  useEffect(() => {
    if (!profile) return
    fetchVenue(profile.venue_id)
      .then((v) => {
        setTc(v?.terminology ?? DEFAULT_TERMINOLOGY)
        setFeatures(v?.features ?? DEFAULT_FEATURES)
      })
      .catch(() => {})
  }, [profile?.venue_id])

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md p-5">
        <header className="flex items-center justify-between py-3">
          <h1 className="text-lg font-semibold">{t(lang, 'adminHome.title')}</h1>
          <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </header>
        <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'categories.noAccess')}</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">{t(lang, 'adminHome.title')}</h1>
          <Link to="/verlauf" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Link to="/hilfe" aria-label={t(lang, 'nav.hilfe')} title={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
        </div>
      </header>

      <Group heading={t(lang, 'adminHome.groupTeam')}>
        <TileLink tile={{ to: '/admin/mitarbeiter', icon: '👔', title: t(lang, 'profil.adminLink'), desc: t(lang, 'adminHome.tileMitarbeiterDesc') }} />
      </Group>

      <Group heading={t(lang, 'adminHome.groupBewertung')}>
        <TileLink tile={{ to: '/admin/kategorien', icon: '🏷️', title: t(lang, 'profil.categoriesLink'), desc: t(lang, 'adminHome.tileKategorienDesc') }} />
        <TileLink tile={{ to: '/admin/kriterien', icon: '⚖️', title: t(lang, 'adminKriterien.title'), desc: t(lang, 'adminHome.tileKriterienDesc') }} />
        {features.analytics && (
          <TileLink tile={{ to: '/admin/analytics', icon: '📊', title: t(lang, 'analytics.title'), desc: t(lang, 'adminHome.tileAnalyticsDesc') }} />
        )}
      </Group>

      <Group heading={t(lang, 'adminHome.groupBetrieb')}>
        <TileLink tile={{ to: '/admin/tische', icon: '🪑', title: terminology.tablesTitle(lang, tc), desc: t(lang, 'adminHome.tileTischeDesc') }} />
        <TileLink tile={{ to: '/admin/schichten', icon: '🕐', title: terminology.shiftsTitle(lang, tc), desc: t(lang, 'adminHome.tileSchichtenDesc') }} />
        <TileLink tile={{ to: '/admin/gaeste', icon: '👥', title: t(lang, 'adminGaeste.title'), desc: t(lang, 'adminHome.tileGaesteDesc') }} />
        <TileLink tile={{ to: '/admin/funktionen', icon: '🧩', title: t(lang, 'adminFunktionen.title'), desc: t(lang, 'adminHome.tileFunktionenDesc') }} />
      </Group>

      <Group heading={t(lang, 'adminHome.groupBezeichnungen')}>
        <TileLink tile={{ to: '/admin/bezeichnungen', icon: '🔤', title: t(lang, 'adminBezeichnungen.title'), desc: t(lang, 'adminHome.tileBezeichnungenDesc') }} />
        <TileLink tile={{ to: '/admin/branding', icon: '🎨', title: t(lang, 'adminBranding.title'), desc: t(lang, 'adminHome.tileBrandingDesc') }} />
      </Group>

      <Group heading={t(lang, 'adminHome.groupTestdaten')}>
        <TileLink tile={{ to: '/admin/testdaten', icon: '🧪', title: t(lang, 'demoData.title'), desc: t(lang, 'adminHome.tileTestdatenDesc') }} />
      </Group>
    </div>
  )
}
