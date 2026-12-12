import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, fetchOwnProfile, fetchVenue, type Profile } from '../lib/supabase'
import { flushQueue } from '../lib/offlineQueue'
import { applyBranding } from '../lib/branding'

interface AuthState {
  session: Session | null
  profile: Profile | null
  loading: boolean
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthState | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = async (userId: string) => {
    const p = await fetchOwnProfile(userId)
    setProfile(p)
  }

  const refreshProfile = async () => {
    if (session?.user.id) await loadProfile(session.user.id)
  }

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session)
      if (data.session) await loadProfile(data.session.user.id)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession)
      if (newSession) {
        await loadProfile(newSession.user.id)
      } else {
        setProfile(null)
      }
    })

    return () => sub.subscription.unsubscribe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    // Branding (Logo/Primärfarbe) ist pro Venue einstellbar (Admin → Branding) – hier zentral statt
    // pro Seite anwenden, da document.documentElement app-weit gilt. Ohne Profil/Venue: Standard-Gold.
    if (!profile?.venue_id) {
      applyBranding(null)
      return
    }
    let cancelled = false
    fetchVenue(profile.venue_id)
      .then((v) => { if (!cancelled) applyBranding(v?.branding ?? null) })
      .catch(() => { if (!cancelled) applyBranding(null) })
    return () => { cancelled = true }
  }, [profile?.venue_id])

  useEffect(() => {
    // Beim App-Start und bei jeder Rückkehr ins Netz versuchen, wartende Offline-Bewertungen
    // nachzusenden (siehe src/lib/offlineQueue.ts). Zentral hier statt pro Seite, damit es z.B.
    // auch greift, wenn jemand offline speichert und erst später eine andere Seite öffnet.
    void flushQueue()
    const onOnline = () => void flushQueue()
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [])

  return (
    <AuthContext.Provider value={{ session, profile, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth muss innerhalb von <AuthProvider> verwendet werden')
  return ctx
}
