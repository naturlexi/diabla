import type { BrandingConfig } from './supabase'
import { venueAssetPublicUrl } from './supabase'

/** '#D4AF37' -> '212 175 55' (Tailwinds "R G B"-Triplet-Konvention fürs <alpha-value>-Pattern). */
function hexToRgbTriplet(hex: string): string | null {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim())
  if (!m) return null
  const int = parseInt(m[1], 16)
  const r = (int >> 16) & 255
  const g = (int >> 8) & 255
  const b = int & 255
  return `${r} ${g} ${b}`
}

const DEFAULT_GOLD_RGB = '212 175 55'
// '#8C0F26' (bisheriges fest verdrahtetes diabla-red) als RGB-Triplet – Fallback, wenn eine Venue
// keine eigene Sekundärfarbe gesetzt hat.
const DEFAULT_SECONDARY_RGB = '140 15 38'

const FAVICON_SELECTOR = 'link[rel="icon"]'
let defaultFaviconHref: string | null = null
let defaultFaviconType: string | null = null

/** Setzt/entfernt ein per Venue hochgeladenes Browser-Tab-Icon zur Laufzeit. Das statische
 * manifest.json (App-Icon beim PWA-Installieren) bleibt davon unberührt – das ist für alle
 * Venues gemeinsam, siehe BrandingConfig.favicon_path-Kommentar in supabase.ts. Das "type"-Attribut
 * (im HTML fest auf image/svg+xml gesetzt) wird beim Umschalten auf ein hochgeladenes PNG/JPG
 * entfernt, sonst ignorieren manche Browser den neuen Link wegen des falschen MIME-Typs. */
function applyFavicon(path: string | null | undefined): void {
  if (typeof document === 'undefined') return
  const link = document.querySelector<HTMLLinkElement>(FAVICON_SELECTOR)
  if (!link) return
  if (defaultFaviconHref === null) {
    defaultFaviconHref = link.href
    defaultFaviconType = link.type
  }
  if (path) {
    link.removeAttribute('type')
    link.href = venueAssetPublicUrl(path)
  } else {
    link.href = defaultFaviconHref
    if (defaultFaviconType) link.type = defaultFaviconType
  }
}

/** Setzt die Marken-Primär- und Sekundärfarbe (Branding pro Venue) als CSS-Variablen, und das
 * Browser-Tab-Icon falls gesetzt; fällt bei fehlenden/ungültigen Werten auf die Standardfarben zurück. */
export function applyBranding(config: BrandingConfig | null | undefined): void {
  const primaryRgb = (config?.primary_color && hexToRgbTriplet(config.primary_color)) || DEFAULT_GOLD_RGB
  const secondaryRgb = (config?.secondary_color && hexToRgbTriplet(config.secondary_color)) || DEFAULT_SECONDARY_RGB
  document.documentElement.style.setProperty('--brand-gold-rgb', primaryRgb)
  document.documentElement.style.setProperty('--brand-secondary-rgb', secondaryRgb)
  applyFavicon(config?.favicon_path)
}
