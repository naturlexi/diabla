import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Diablito from '../components/icons/Diablito'
import Engelchen from '../components/icons/Engelchen'
import { fetchRatings, type RatingListItem } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function Verlauf() {
  const { profile } = useAuth()
  const [seasonal, setSeasonal] = useState(false)
  const [entries, setEntries] = useState<RatingListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!profile) return
    setLoading(true)
    fetchRatings(profile.venue_id)
      .then(setEntries)
      .catch((err) => setError(err instanceof Error ? err.message : 'Verlauf konnte nicht geladen werden'))
      .finally(() => setLoading(false))
  }, [profile])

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

      {loading && <p className="mt-4 text-sm text-diabla-muted">Lädt …</p>}
      {error && <p className="mt-4 text-sm text-diabla-red">{error}</p>}
      {!loading && !error && entries.length === 0 && (
        <p className="mt-4 text-sm text-diabla-muted">Noch keine Bewertungen. Leg mit „+“ los.</p>
      )}

      <ul className="mt-2 space-y-2">
        {entries.map((e) => {
          const Icon = e.top_score?.polarity === 'teufel' ? Diablito : Engelchen
          const time = new Date(e.created_at).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
          return (
            <li key={e.id}>
              <Link
                to={`/bewertung/${e.id}`}
                className="row-card flex items-center justify-between rounded-xl border border-diabla-outline/40 p-3"
              >
                <div>
                  <div className="text-sm font-medium">{e.table_ref || 'Ohne Tisch'}</div>
                  <div className="text-xs text-diabla-muted">{time}</div>
                </div>
                {e.top_score && (
                  <div
                    className={`score-badge ${e.top_score.polarity} flex items-center gap-1 rounded-full border border-diabla-outline/40 px-2 py-1`}
                  >
                    <Icon filled size={14} />
                    <span className="text-xs">×{e.top_score.magnitude}</span>
                  </div>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
