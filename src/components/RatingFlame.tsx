import { useState } from 'react'
import Diablito from './icons/Diablito'
import Engelchen from './icons/Engelchen'
import type { Polarity } from '../lib/supabase'

interface Props {
  label: string
  defaultPolarity: Polarity
  onChange?: (polarity: Polarity, magnitude: number) => void
}

/** Eine Kategorie-Zeile: Engel/Teufel-Umschalter + 1–5 Bewertungssymbole. */
export default function RatingFlame({ label, defaultPolarity, onChange }: Props) {
  const [polarity, setPolarity] = useState<Polarity>(defaultPolarity)
  const [magnitude, setMagnitude] = useState(0)

  const togglePolarity = () => {
    const next: Polarity = polarity === 'engel' ? 'teufel' : 'engel'
    setPolarity(next)
    onChange?.(next, magnitude)
  }

  const pick = (n: number) => {
    setMagnitude(n)
    onChange?.(polarity, n)
  }

  const Icon = polarity === 'engel' ? Engelchen : Diablito

  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="text-sm text-diabla-ivory">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={togglePolarity}
          aria-label="Polarität umschalten"
          className="rounded-full border border-diabla-outline px-2 py-1 text-xs text-diabla-muted hover:border-diabla-gold"
        >
          {polarity === 'engel' ? '😇' : '😈'}
        </button>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => pick(n)} aria-label={`${n} von 5`}>
              <Icon filled={n <= magnitude} size={16} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
