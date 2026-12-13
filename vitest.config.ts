import { defineConfig } from 'vitest/config'

// supabase.ts erzeugt beim Import einen echten Supabase-Client (Modul-Seiteneffekt) und
// liest dafür import.meta.env.VITE_SUPABASE_*. Für reine Unit-Tests der Scoring-/Schicht-
// Logik reichen Dummy-Werte – es wird in diesen Tests nie tatsächlich ein Request ausgelöst.
export default defineConfig({
  define: {
    'import.meta.env.VITE_SUPABASE_URL': JSON.stringify('https://test.invalid'),
    'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify('test-anon-key')
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts']
  }
})
