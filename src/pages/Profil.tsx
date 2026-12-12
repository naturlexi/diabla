import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { signOut } from '../lib/supabase'

export default function Profil() {
  const { profile, session } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  const handleSignOut = async () => {
    setBusy(true)
    await signOut()
    navigate('/login')
  }

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">Mein Profil</h1>
        <Link to="/verlauf" className="text-sm text-diabla-muted">Zurück</Link>
      </header>

      <div className="mt-2 flex items-start gap-2 rounded-xl border border-diabla-gold/30 bg-diabla-gold/10 p-3">
        <span className="text-base leading-none">ℹ️</span>
        <p className="text-xs leading-relaxed text-diabla-muted">
          Fairness-Hinweis: Auch dein eigenes Bewertungsverhalten wird auf Muster geprüft
          (z.&nbsp;B. immer gleiche Werte) — das schützt alle Gäste und Kolleg:innen gleichermaßen.
        </p>
      </div>

      <div className="mt-5 space-y-3 rounded-xl border border-diabla-outline/40 p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-diabla-muted">Name</span>
          <span>{profile?.name ?? '—'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-diabla-muted">Rolle</span>
          <span>{profile?.role ?? '—'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-diabla-muted">E-Mail</span>
          <span>{session?.user.email}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-diabla-muted">Sprache</span>
          <span>{profile?.language ?? 'de'}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSignOut}
        disabled={busy}
        className="mt-6 w-full rounded-lg border border-diabla-outline py-2.5 text-sm text-diabla-muted disabled:opacity-50"
      >
        Abmelden
      </button>
    </div>
  )
}
