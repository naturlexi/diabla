import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Diablito from '../components/icons/Diablito'
import Engelchen from '../components/icons/Engelchen'
import { fetchRatingDetail, type RatingDetail } from '../lib/supabase'

export default function BewertungDetail() {
  const { id } = useParams()
  const [detail, setDetail] = useState<RatingDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    fetchRatingDetail(id)
      .then(setDetail)
      .catch((err) => setError(err instanceof Error ? err.message : 'Bewertung konnte nicht geladen werden'))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">Bewertung</h1>
        <Link to="/verlauf" className="text-sm text-diabla-muted">Zurück</Link>
      </header>

      {loading && <p className="text-sm text-diabla-muted">Lädt …</p>}
      {error && <p className="text-sm text-diabla-red">{error}</p>}
      {!loading && !error && !detail && <p className="text-sm text-diabla-muted">Nicht gefunden.</p>}

      {detail && (
        <>
          <div className="flex items-center justify-between">
            <div className="text-sm text-diabla-muted">
              {detail.table_ref || 'Ohne Tisch'} ·{' '}
              {new Date(detail.created_at).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
            </div>
            {detail.created_by_name && (
              <div className="rounded-full border border-diabla-outline/40 px-2.5 py-1 text-xs text-diabla-muted">
                von {detail.created_by_name}
              </div>
            )}
          </div>

          {detail.scores.length === 0 ? (
            <p className="mt-4 text-sm text-diabla-muted">Keine Kategorie-Bewertungen erfasst.</p>
          ) : (
            <ul className="mt-4 divide-y divide-diabla-outline/30 rounded-xl border border-diabla-outline/40 px-3">
              {detail.scores.map((c) => {
                const Icon = c.polarity === 'teufel' ? Diablito : Engelchen
                return (
                  <li key={c.category_key} className="flex items-center justify-between py-2 text-sm">
                    <span>{c.label_de}</span>
                    <div className="flex gap-1">
                      {Array.from({ length: c.magnitude }).map((_, i) => (
                        <Icon key={i} filled size={14} />
                      ))}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          {detail.comment && <p className="mt-4 text-sm text-diabla-muted">{detail.comment}</p>}
        </>
      )}
    </div>
  )
}
