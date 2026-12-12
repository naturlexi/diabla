import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  DEFAULT_BRANDING,
  fetchVenue,
  updateBranding,
  uploadVenueLogo,
  venueLogoPublicUrl,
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
  const fileInputRef = useRef<HTMLInputElement>(null)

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

  const handleResetColor = () => void save({ ...branding, primary_color: DEFAULT_BRANDING.primary_color })
  const handleRemoveLogo = () => void save({ ...branding, logo_path: null })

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
            <h2 className="text-sm font-semibold">{t(lang, 'adminBranding.logoLabel')}</h2>
            <p className="mt-1 text-xs text-diabla-muted">{t(lang, 'adminBranding.logoHint')}</p>
            {branding.logo_path && (
              <div className="mt-3 flex items-center gap-3">
                <img src={venueLogoPublicUrl(branding.logo_path)} alt="" className="h-14 w-14 rounded-lg border border-diabla-outline/40 object-contain bg-diabla-ivory/5 p-1" />
                <button type="button" onClick={handleRemoveLogo} disabled={saving} className="text-xs text-diabla-red underline disabled:opacity-50">
                  {t(lang, 'adminBranding.removeLogo')}
                </button>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleLogoUpload(f) }}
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
