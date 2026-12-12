import type { BrandingConfig } from './supabase'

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

/** Setzt die Marken-Primärfarbe (Branding pro Venue) als CSS-Variable; fällt bei fehlendem/ungültigem Wert auf das Standard-Gold zurück. */
export function applyBranding(config: BrandingConfig | null | undefined): void {
  const rgb = (config?.primary_color && hexToRgbTriplet(config.primary_color)) || DEFAULT_GOLD_RGB
  document.documentElement.style.setProperty('--brand-gold-rgb', rgb)
}
