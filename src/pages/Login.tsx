import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signInWithPassword } from '../lib/supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await signInWithPassword(email, password)
      navigate('/verlauf')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login fehlgeschlagen')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
      <h1 className="text-2xl font-bold text-diabla-gold">Diabla</h1>
      <p className="mt-1 text-sm text-diabla-muted">Melde dich mit deinem Team-Account an.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <label className="block text-sm">
          E-Mail
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2"
            placeholder="du@beispiel.com"
          />
        </label>
        <label className="block text-sm">
          Passwort
          <input
            type="password"
            required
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
          {busy ? 'Einen Moment…' : 'Anmelden'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-diabla-muted">
        Noch kein Konto?{' '}
        <Link to="/register" className="text-diabla-gold">
          Registrieren
        </Link>
      </p>
    </div>
  )
}
