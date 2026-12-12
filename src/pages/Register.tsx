import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signUpWithPassword } from '../lib/supabase'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [needsConfirmation, setNeedsConfirmation] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const { session } = await signUpWithPassword(email, password)
      if (session) {
        navigate('/onboarding')
      } else {
        setNeedsConfirmation(true)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registrierung fehlgeschlagen')
    } finally {
      setBusy(false)
    }
  }

  if (needsConfirmation) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6 text-center">
        <h1 className="text-xl font-semibold text-diabla-gold">Fast geschafft</h1>
        <p className="mt-3 text-sm text-diabla-muted">
          Wir haben dir eine Bestätigungs-E-Mail an <strong>{email}</strong> geschickt. Klick auf den Link
          darin und melde dich danach hier an.
        </p>
        <Link to="/login" className="mt-6 text-sm text-diabla-gold">
          Zur Anmeldung
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
      <h1 className="text-2xl font-bold text-diabla-gold">Konto erstellen</h1>
      <p className="mt-1 text-sm text-diabla-muted">Im nächsten Schritt wählst du deinen Betrieb.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <label className="block text-sm">
          E-Mail
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          Passwort
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2"
          />
        </label>

        {error && <p className="text-sm text-diabla-red">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-diabla-gold py-2.5 font-semibold text-diabla-bg disabled:opacity-50"
        >
          {busy ? 'Einen Moment…' : 'Weiter'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-diabla-muted">
        Schon ein Konto?{' '}
        <Link to="/login" className="text-diabla-gold">
          Anmelden
        </Link>
      </p>
    </div>
  )
}
