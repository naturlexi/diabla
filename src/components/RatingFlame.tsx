import Diablito from './icons/Diablito'
import Engelchen from './icons/Engelchen'
import { t, type Lang } from '../lib/i18n'
import type { Polarity } from '../lib/supabase'

interface Props {
  label: string
  lang: Lang
  /** 0 = noch nicht bewertet. Sonst: Teufel 5..1 dann Engel 1..5, als Index 1..10. */
  value: number
  onChange: (polarity: Polarity, magnitude: number) => void
}

const STEP_COUNT = 10
const CENTER = STEP_COUNT / 2 // 5

export function stepToScore(step: number): { polarity: Polarity; magnitude: 1 | 2 | 3 | 4 | 5 } {
  if (step < CENTER) {
    return { polarity: 'teufel', magnitude: (CENTER - step) as 1 | 2 | 3 | 4 | 5 }
  }
  return { polarity: 'engel', magnitude: (step - CENTER + 1) as 1 | 2 | 3 | 4 | 5 }
}

/** Inverse von stepToScore – liefert den 1-basierten Slider-"value" (0 = unbewertet). */
export function scoreToValue(polarity: Polarity, magnitude: number): number {
  const step = polarity === 'teufel' ? CENTER - magnitude : CENTER - 1 + magnitude
  return step + 1
}

/** Ein Kategorie-Regler: durchgehende Skala von Teufel (links, schlecht) bis Engel (rechts, gut). */
export default function RatingFlame({ label, lang, value, onChange }: Props) {
  const selectedStep = value > 0 ? value - 1 : null

  const pick = (step: number) => {
    const { polarity, magnitude } = stepToScore(step)
    onChange(polarity, magnitude)
  }

  return (
    <div className="py-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-diabla-ivory">{label}</span>
        <div className="flex items-center gap-2 text-xs text-diabla-muted">
          <span>{t(lang, 'rating.bad')}</span>
          <span className="text-diabla-outline">·</span>
          <span>{t(lang, 'rating.good')}</span>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between gap-1">
        {Array.from({ length: STEP_COUNT }).map((_, step) => {
          const { polarity, magnitude } = stepToScore(step)
          const isTeufelSide = polarity === 'teufel'
          const isSelected = selectedStep === step
          const selected = selectedStep !== null ? stepToScore(selectedStep) : null
          const inSelectedRange = selected !== null && selected.polarity === polarity && magnitude <= selected.magnitude
          const Icon = isTeufelSide ? Diablito : Engelchen

          return (
            <button
              key={step}
              type="button"
              onClick={() => pick(step)}
              aria-label={`${isTeufelSide ? t(lang, 'rating.bad') : t(lang, 'rating.good')} ${magnitude}/5`}
              className={`flex-1 rounded-md py-1 transition-transform ${isSelected ? 'scale-125' : ''}`}
            >
              <Icon filled size={isSelected ? 20 : 16} opacity={inSelectedRange || isSelected ? 1 : 0.3} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
