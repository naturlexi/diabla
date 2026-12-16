import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  DEFAULT_BRANDING,
  fetchVenue,
  updateBranding,
  uploadVenueFavicon,
  uploadVenueHeroImage,
  uploadVenueLogo,
  venueAssetPublicUrl,
  type BrandingConfig
} from '../lib/supabase'
import { applyBranding } from '../lib/branding'
import { normalizeLang, t } from '../lib/i18n'

export default function AdminBranding() {
  const { profile } = useAuth()
  const lang = normalizeLang(profile?.language)
  const isAdmin = profile?.role === 'manager' || profile?.role === 'inhaber'

  const [branding, setBranding] = useState<BrandingConfig>(DEFAULT_BRANDING)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const logoInputRef = useRef<HTMLInputElement>(null)
  const heroInputRef = useRef<HTMLInputElement>(null)
  const faviconInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!profile) return
    setLoading(true)
    fetchVenue(profile.venue_id)
      .then((v) => setBranding(v?.branding ?? DEFAULT_BRANDING))
      .catch((err) => setError(err instanceof Error ? err.message : String(err)))
      .finally(() => setLoading(false))
  }, [profile?.venue_id])

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md p-5">
        <header className="flex items-center justify-between py-3">
          <h1 className="text-lg font-semibold">{t(lang, 'adminBranding.title')}</h1>
          <Link to="/admin" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </header>
        <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'categories.noAccess')}</p>
      </div>
    )
  }

  const save = async (next: BrandingConfig) => {
    if (!profile) return
    setSaving(true)
    setError(null)
    setSaved(false)
    try {
      await updateBranding(profile.venue_id, next)
      setBranding(next)
      applyBranding(next)
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'demoData.error'))
    } finally {
      setSaving(false)
    }
  }

  const handleColorChange = (color: string) => {
    void save({ ...branding, primary_color: color })
  }

  const handleSecondaryColorChange = (color: string) => {
    void save({ ...branding, secondary_color: color })
  }

  const handleLogoUpload = async (file: File) => {
    if (!profile) return
    setSaving(true)
    setError(null)
    try {
      const ext = file.name.split('.').pop() || 'png'
      const path = await uploadVenueLogo(profile.venue_id, file, ext)
      await save({ ...branding, logo_path: path })
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'demoData.error'))
    } finally {
      setSaving(false)
    }
  }

  const handleHeroUpload = async (file: File) => {
    if (!profile) return
    setSaving(true)
    setError(null)
    try {
      const ext = file.name.split('.').pop() || 'jpg'
      const path = await uploadVenueHeroImage(profile.venue_id, file, ext)
      await save({ ...branding, hero_image_path: path })
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'demoData.error'))
    } finally {
      setSaving(false)
    }
  }

  const handleFaviconUpload = async (file: File) => {
    if (!profile) return
    setSaving(true)
    setError(null)
    try {
      const ext = file.name.split('.').pop() || 'png'
      const path = await uploadVenueFavicon(profile.venue_id, file, ext)
      await save({ ...branding, favicon_path: path })
    } catch (err) {
      setError(err instanceof Error ? err.message : t(lang, 'demoData.error'))
    } finally {
      setSaving(false)
    }
  }

  const handleResetColor = () => void save({ ...branding, primary_color: DEFAULT_BRANDING.primary_color })
  const handleResetSecondaryColor = () => void save({ ...branding, secondary_color: DEFAULT_BRANDING.secondary_color })
  const handleRemoveLogo = () => void save({ ...branding, logo_path: null })
  const handleRemoveHero = () => void save({ ...branding, hero_image_path: null })
  const handleRemoveFavicon = () => void save({ ...branding, favicon_path: null })

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">{t(lang, 'adminBranding.title')}</h1>
          <Link to="/admin" className="text-sm text-diabla-muted">{t(lang, 'common.back')}</Link>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <Link to="/hilfe#branding" aria-label={t(lang, 'nav.hilfe')} title={t(lang, 'nav.hilfe')} className="rounded-full border border-diabla-outline px-2 py-0.5 text-sm">❔</Link>
        </div>
      </header>

      <p className="mt-2 text-sm text-diabla-muted">{t(lang, 'adminBranding.hint')}</p>

      {error && <p className="mt-3 text-sm text-diabla-red">{error}</p>}
      {loading && <p className="mt-4 text-sm text-diabla-muted">{t(lang, 'common.loading')}</p>}

      {!loading && (
        <>
          <div className="mt-4 rounded-xl border border-diabla-outline/40 p-4">
            <h2 className="text-sm font-semibold">{t(lang, 'adminBranding.colorLabel')}</h2>
            <div className="mt-2 flex items-center gap-3">
              <input
                type="color"
                value={branding.primary_color}
                onChange={(e) => handleColorChange(e.target.value)}
                disabled={saving}
                className="h-11 w-14 rounded-lg border border-diabla-outline bg-transparent"
              />
              <span className="font-mono text-sm text-diabla-muted">{branding.primary_color}</span>
              {branding.primary_color !== DEFAULT_BRANDING.primary_color && (
                <button type="button" onClick={handleResetColor} disabled={saving} className="ml-auto text-xs text-diabla-muted underline disabled:opacity-50">
                  {t(lang, 'adminBranding.resetColor')}
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 rounded-xl border border-diabla-outline/40 p-4">
            <h2 className="text-sm font-semibold">{t(lang, 'adminBranding.secondaryColorLabel')}</h2>
            <p className="mt-1 text-xs text-diabla-muted">{t(lang, 'adminBranding.secondaryColorHint')}</p>
            <div className="mt-2 flex items-center gap-3">
              <input
                type="color"
                value={branding.secondary_color ?? DEFAULT_BRANDING.secondary_color}
                onChange={(e) => handleSecondaryColorChange(e.target.value)}
                disabled={saving}
                className="h-11 w-14 rounded-lg border border-diabla-outline bg-transparent"
              />
              <span className="font-mono text-sm text-diabla-muted">{branding.secondary_color ?? DEFAULT_BRANDING.secondary_color}</span>
              {(branding.secondary_color ?? DEFAULT_BRANDING.secondary_color) !== DEFAULT_BRANDING.secondary_color && (
                <button type="button" onClick={handleResetSecondaryColor} disabled={saving} className="ml-auto text-xs text-diabla-muted underline disabled:opacity-50">
                  {t(lang, 'adminBranding.resetColor')}
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 rounded-xl border border-diabla-outline/40 p-4">
            <h2 className="text-sm font-semibold">{t(lang, 'adminBranding.logoLabel')}</h2>
            <p className="mt-1 text-xs text-diabla-muted">{t(lang, 'adminBranding.logoHint')}</p>
            {branding.logo_path && (
              <div className="mt-3 flex items-center gap-3">
                <img src={venueAssetPublicUrl(branding.logo_path)} alt="" className="h-14 w-14 rounded-lg border border-diabla-outline/40 object-contain bg-diabla-ivory/5 p-1" />
                <button type="button" onClick={handleRemoveLogo} disabled={saving} className="text-xs text-diabla-red underline disabled:opacity-50">
                  {t(lang, 'adminBranding.removeLogo')}
                </button>
              </div>
            )}
            <input
              ref={logoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleLogoUpload(f) }}
              disabled={saving}
              className="mt-3 w-full text-xs text-diabla-muted file:mr-3 file:rounded-lg file:border file:border-diabla-outline file:bg-transparent file:px-3 file:py-1.5 file:text-xs file:text-diabla-ivory"
            />
          </div>

          <div className="mt-3 rounded-xl border border-diabla-outline/40 p-4">
            <h2 className="text-sm font-semibold">{t(lang, 'adminBranding.heroLabel')}</h2>
            <p className="mt-1 text-xs text-diabla-muted">{t(lang, 'adminBranding.heroHint')}</p>
            {branding.hero_image_path && (
              <div className="mt-3 space-y-2">
                <img src={venueAssetPublicUrl(branding.hero_image_path)} alt="" className="h-24 w-full rounded-lg border border-diabla-outline/40 object-cover" />
                <button type="button" onClick={handleRemoveHero} disabled={saving} className="text-xs text-diabla-red underline disabled:opacity-50">
                  {t(lang, 'adminBranding.removeHero')}
                </button>
              </div>
            )}
            <input
              ref={heroInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleHeroUpload(f) }}
              disabled={saving}
              className="mt-3 w-full text-xs text-diabla-muted file:mr-3 file:rounded-lg file:border file:border-diabla-outline file:bg-transparent file:px-3 file:py-1.5 file:text-xs file:text-diabla-ivory"
            />
          </div>

          <div className="mt-3 rounded-xl border border-diabla-outline/40 p-4">
            <h2 className="text-sm font-semibold">{t(lang, 'adminBranding.faviconLabel')}</h2>
            <p className="mt-1 text-xs text-diabla-muted">{t(lang, 'adminBranding.faviconHint')}</p>
            {branding.favicon_path && (
              <div className="mt-3 flex items-center gap-3">
                <img src={venueAssetPublicUrl(branding.favicon_path)} alt="" className="h-8 w-8 rounded border border-diabla-outline/40 object-contain bg-diabla-ivory/5 p-0.5" />
                <button type="button" onClick={handleRemoveFavicon} disabled={saving} className="text-xs text-diabla-red underline disabled:opacity-50">
                  {t(lang, 'adminBranding.removeFavicon')}
                </button>
              </div>
            )}
            <input
              ref={faviconInputRef}
              type="file"
              accept="image/png,image/x-icon,image/svg+xml"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFaviconUpload(f) }}
              disabled={saving}
              className="mt-3 w-full text-xs text-diabla-muted file:mr-3 file:rounded-lg file:border file:border-diabla-outline file:bg-transparent file:px-3 file:py-1.5 file:text-xs file:text-diabla-ivory"
            />
          </div>

          {saved && !saving && <p className="mt-3 text-xs text-diabla-gold">{t(lang, 'bezeichnung.saved')}</p>}
        </>
      )}
    </div>
  )
}
