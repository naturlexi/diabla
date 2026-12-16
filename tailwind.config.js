/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        diabla: {
          // Per-Venue überschreibbar (Branding/Theme). --brand-secondary-rgb ist ein "R G B"-Triplet
          // (Tailwinds <alpha-value>-Konvention), DAMIT Opacity-Modifier (bg-diabla-red/10 etc.)
          // weiter funktionieren – ein fertiger var(--x, #hex)-String würde das brechen, da
          // Tailwind daraus keinen Alpha-Kanal mehr ableiten kann. Default in index.css gesetzt.
          red: 'rgb(var(--brand-secondary-rgb) / <alpha-value>)',
          // Per-Venue überschreibbar (Branding/Theme). --brand-gold-rgb ist ein "R G B"-Triplet
          // (Tailwinds <alpha-value>-Konvention), DAMIT Opacity-Modifier (bg-diabla-gold/10 etc.)
          // weiter funktionieren – ein fertiger var(--x, #hex)-String würde das brechen, da
          // Tailwind daraus keinen Alpha-Kanal mehr ableiten kann. Default in index.css gesetzt.
          // Siehe applyVenueBranding() in App.tsx, das --brand-gold-rgb nach dem Login setzt.
          gold: 'rgb(var(--brand-gold-rgb) / <alpha-value>)',
          bg: '#141212',
          ivory: '#F5F1E8',
          muted: '#C7C2B8',
          outline: '#4A4A4A'
        }
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
}
