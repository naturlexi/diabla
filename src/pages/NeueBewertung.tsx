import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import RatingFlame from '../components/RatingFlame'
import { createRating, type Polarity, type RatingScoreInput } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const CATEGORY_DEFS: { key: string; label: string; polarity: Polarity }[] = [
  { key: 'freundlichkeit', label: 'Freundlichkeit', polarity: 'engel' },
  { key: 'sonderwunsch', label: 'Sonderwunsch', polarity: 'teufel' },
  { key: 'trinkgeld', label: 'Trinkgeld', polarity: 'teufel' },
  { key: 'puenktlichkeit', label: 'Pünktlichkeit', polarity: 'engel' },
  { key: 'gruppendynamik', label: 'Gruppendynamik', polarity: 'engel' }
]

export default function NeueBewertung() {
  const navigate = useNavigate()
  const { session, profile } = useAuth()
  const [tableRef, setTableRef] = useState('')
  const [comment, setComment] = useState('')
  const [offline, setOffline] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [scores, setScores] = useState<Record<string, RatingScoreInput>>({})

  const handleChange = (key: string) => (polarity: Polarity, magnitude: number) => {
    setScores((prev) => ({ ...prev, [key]: { category_key: key, polarity, magnitude: magnitude as 1 | 2 | 3 | 4 | 5 } }))
    if (magnitude === 5) {
      setToast(
        polarity === 'engel'
          ? '😇 Volltreffer! Dieser Gast verdient einen Orden.'
          : '😈 Teufelsmodus aktiviert! Durchatmen nicht vergessen.'
      )
    } else {
      setToast(null)
    }
  }

  const handleSave = async () => {
    if (!session || !profile) return
    setError(null)
    setSaving(true)
    try {
      await createRating({
        venue_id: profile.venue_id,
        created_by: session.user.id,
        table_ref: tableRef || undefined,
        comment: comment || undefined,
        scores: Object.values(scores)
      })
      navigate('/verlauf')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bewertung konnte nicht gespeichert werden')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-md p-5">
      <header className="flex items-center justify-between py-3">
        <h1 className="text-lg font-semibold">Neue Bewertung</h1>
        <Link to="/verlauf" className="text-sm text-diabla-muted">Abbrechen</Link>
      </header>

      <div className="flex items-center gap-2">
        <input
          value={tableRef}
          onChange={(e) => setTableRef(e.target.value)}
          placeholder="Tisch-Nr."
          className="w-28 rounded-lg border border-diabla-outline bg-transparent px-3 py-1.5 text-sm"
        />
        <span className="text-xs text-diabla-muted">heute · {new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</span>
        <button
          type="button"
          onClick={() => setOffline((v) => !v)}
          className={`ml-auto rounded-full border px-3 py-1 text-xs ${offline ? 'border-diabla-muted text-diabla-muted' : 'border-diabla-gold text-diabla-gold'}`}
        >
          {offline ? '📴 Offline' : '📶 Online'}
        </button>
      </div>

      {offline && (
        <div className="mt-3 rounded-lg bg-diabla-outline/20 p-3 text-xs text-diabla-muted">
          📴 Offline – wird lokal gespeichert und automatisch synchronisiert, sobald wieder Netz da ist.
        </div>
      )}

      <div className="mt-4 divide-y divide-diabla-outline/30 rounded-xl border border-diabla-outline/40 px-3">
        {CATEGORY_DEFS.map((c) => (
          <RatingFlame key={c.key} label={c.label} defaultPolarity={c.polarity} onChange={handleChange(c.key)} />
        ))}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Kommentar (optional)"
        className="mt-4 w-full rounded-lg border border-diabla-outline bg-transparent p-3 text-sm"
        rows={3}
      />

      {error && <p className="mt-3 text-sm text-diabla-red">{error}</p>}

      <button
        type="button"
        onClick={handleSave}
        disabled={saving || Object.keys(scores).length === 0}
        className="mt-4 w-full rounded-lg bg-diabla-gold py-2.5 font-semibold text-diabla-bg disabled:opacity-50"
      >
        {saving ? 'Speichert …' : 'Bewertung speichern'}
      </button>

      {toast && (
        <div className="fixed inset-x-4 bottom-6 mx-auto flex max-w-md items-center justify-between rounded-lg bg-diabla-red px-4 py-3 text-sm shadow-lg">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast(null)} aria-label="Schließen" className="ml-3 text-lg leading-none">
            ×
          </button>
        </div>
      )}
    </div>
  )
}
