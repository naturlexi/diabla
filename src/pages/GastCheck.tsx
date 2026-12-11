import { useState } from 'react'
import { Link } from 'react-router-dom'

/** Doppel-Erfassung-Schutz: prüft vor dem Anlegen, ob derselbe Gast schon von jemandem bewertet wurde. */
export default function GastCheck() {
  const [phone, setPhone] = useState('')
  const [result, setResult] = useState<null | { foundBy: string }>(null)

  const check = () => {
    // Platzhalter: echte Prüfung läuft serverseitig über den gehashten guest_phone_hash.
    setResult(phone.length >= 4 ? { foundBy: 'Ana R. (Kollegin)' } : null)
  }

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">Gast-Check</h1>
        <Link to="/verlauf" className="text-sm text-diabla-muted">Zurück</Link>
      </header>

      <p className="text-sm text-diabla-muted">
        Telefonnummer oder Reservierungsnamen eingeben, um zu sehen, ob dieser Gast schon bewertet wurde.
      </p>

      <input
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="z. B. +507 6xxx xxxx"
        className="mt-3 w-full rounded-lg border border-diabla-outline bg-transparent px-3 py-2 text-sm"
      />

      <button
        type="button"
        onClick={check}
        className="mt-3 w-full rounded-lg bg-diabla-gold py-2.5 font-semibold text-diabla-bg"
      >
        Prüfen
      </button>

      {result && (
        <Link
          to="/verlauf"
          className="linked-note mt-4 block rounded-lg border border-diabla-gold/40 bg-diabla-gold/10 p-3 text-sm"
        >
          👥 Auch bewertet von {result.foundBy} — verknüpfte Perspektive, kein Duplikat
        </Link>
      )}

      {!result && phone.length > 0 && (
        <p className="mt-4 text-xs text-diabla-muted">Noch keine Bewertung zu diesem Gast gefunden.</p>
      )}
    </div>
  )
}
