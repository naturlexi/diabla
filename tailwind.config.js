/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        diabla: {
          red: '#8C0F26',
          gold: '#D4AF37',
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
