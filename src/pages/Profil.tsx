import { useState } from 'react'
import { Link } from 'react-router-dom'

const ROLES = ['kellner', 'barkeeper', 'host', 'koch', 'schichtleiter', 'manager', 'inhaber'] as const

export default function Profil() {
  const [name, setName] = useState('')
  const [role, setRole] = useState<string>('kellner')
  const [language, setLanguage] = useState('de')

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

      <form className="mt-5 space-y-4">
        <label className="block text-sm">
          Name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-diabla-ivory"
            placeholder="Dein Name"
          />
        </label>

        <label className="block text-sm">
          Rolle
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="mt-1 w-full rounded-lg border border-diabla-outline bg-diabla-bg px-3 py-2 text-diabla-ivory"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          Sprache
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="mt-1 w-full rounded-lg border border-diabla-outline bg-diabla-bg px-3 py-2 text-diabla-ivory"
          >
            <option value="de">Deutsch</option>
            <option value="en">English</option>
            <option value="es">Español</option>
          </select>
        </label>

        <button
          type="submit"
          className="w-full rounded-lg bg-diabla-gold py-2.5 font-semibold text-diabla-bg"
        >
          Speichern
        </button>
      </form>
    </div>
  )
}
