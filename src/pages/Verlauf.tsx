import { useState } from 'react'
import { Link } from 'react-router-dom'
import Diablito from '../components/icons/Diablito'
import Engelchen from '../components/icons/Engelchen'

const ENTRIES = [
  { id: '1', table: 'Tisch 12', guest: 'Luis P.', polarity: 'teufel' as const, magnitude: 5, time: '21:40' },
  { id: '2', table: 'Tisch 3', guest: 'Maria G.', polarity: 'engel' as const, magnitude: 5, time: '20:55' },
  { id: '3', table: 'Tisch 7', guest: 'Maria G.', polarity: 'teufel' as const, magnitude: 3, time: '20:10' }
]

export default function Verlauf() {
  const [seasonal, setSeasonal] = useState(false)

  return (
    <div className={`mx-auto max-w-md p-5 ${seasonal ? 'halloween' : ''}`}>
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">Verlauf</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSeasonal((v) => !v)}
            className={`rounded-full border px-2.5 py-1 text-xs ${seasonal ? 'border-diabla-gold text-diabla-gold' : 'border-diabla-outline text-diabla-muted'}`}
          >
            {seasonal ? '🎃 An' : '🎃 Skin'}
          </button>
          <Link to="/schichtuebergabe" aria-label="Schichtübergabe" className="rounded-full border border-diabla-outline px-2.5 py-1">
            📋
          </Link>
          <Link to="/neue-bewertung" aria-label="Neue Bewertung" className="rounded-full bg-diabla-gold px-2.5 py-1 text-diabla-bg">
            +
          </Link>
        </div>
      </header>

      <ul className="mt-2 space-y-2">
        {ENTRIES.map((e) => {
          const Icon = e.polarity === 'engel' ? Engelchen : Diablito
          return (
            <li key={e.id}>
              <Link
                to={`/bewertung/${e.id}`}
                className="row-card flex items-center justify-between rounded-xl border border-diabla-outline/40 p-3"
              >
                <div>
                  <div className="text-sm font-medium">{e.table} · {e.guest}</div>
                  <div className="text-xs text-diabla-muted">{e.time}</div>
                </div>
                <div className={`score-badge ${e.polarity} flex items-center gap-1 rounded-full border border-diabla-outline/40 px-2 py-1`}>
                  <Icon filled size={14} />
                  <span className="text-xs">×{e.magnitude}</span>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
