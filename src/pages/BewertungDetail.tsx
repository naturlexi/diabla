import { Link, useParams } from 'react-router-dom'
import Diablito from '../components/icons/Diablito'
import Engelchen from '../components/icons/Engelchen'

const EXAMPLE = [
  { label: 'Freundlichkeit', polarity: 'engel' as const, magnitude: 4 },
  { label: 'Sonderwunsch', polarity: 'teufel' as const, magnitude: 3 },
  { label: 'Trinkgeld', polarity: 'teufel' as const, magnitude: 2 },
  { label: 'Pünktlichkeit', polarity: 'engel' as const, magnitude: 3 },
  { label: 'Gruppendynamik', polarity: 'engel' as const, magnitude: 5 }
]

export default function BewertungDetail() {
  const { id } = useParams()

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">Bewertung #{id}</h1>
        <Link to="/verlauf" className="text-sm text-diabla-muted">Zurück</Link>
      </header>

      <div className="flex items-center justify-between">
        <div className="text-sm text-diabla-muted">Tisch 7 · heute 20:10</div>
        <div className="archetype-chip rounded-full border border-diabla-gold/40 bg-diabla-gold/10 px-2.5 py-1 text-xs">
          🏷️ Archetyp: Der Verhandler
        </div>
      </div>

      <ul className="mt-4 divide-y divide-diabla-outline/30 rounded-xl border border-diabla-outline/40 px-3">
        {EXAMPLE.map((c) => {
          const Icon = c.polarity === 'engel' ? Engelchen : Diablito
          return (
            <li key={c.label} className="flex items-center justify-between py-2 text-sm">
              <span>{c.label}</span>
              <div className="flex gap-1">
                {Array.from({ length: c.magnitude }).map((_, i) => (
                  <Icon key={i} filled size={14} />
                ))}
              </div>
            </li>
          )
        })}
      </ul>

      <p className="mt-4 text-sm text-diabla-muted">
        Hat ständig nach Rabatt gefragt, war aber am Ende witzig und hat gut Trinkgeld dagelassen.
      </p>

      <Link
        to="/verlauf"
        className="linked-note mt-4 block rounded-lg border border-diabla-gold/40 bg-diabla-gold/10 p-3 text-sm"
      >
        👥 Auch bewertet von Ana R. (Kollegin) — verknüpfte Perspektive, kein Duplikat
      </Link>

      <button type="button" className="mt-5 w-full rounded-lg border border-diabla-outline py-2.5 text-sm">
        Bearbeiten
      </button>
    </div>
  )
}
