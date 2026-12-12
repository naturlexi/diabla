interface Props {
  filled?: boolean
  size?: number
  className?: string
  color?: string
  opacity?: number
}

/** Engelsgesicht – positive (Engel) Bewertungsseite: Heiligenschein, sanftes Lächeln. */
export default function Engelchen({ filled = true, size = 18, className, color = '#D4AF37', opacity = 1 }: Props) {
  const fill = filled ? color : 'none'
  const stroke = filled ? 'none' : '#4A4A4A'
  const haloStroke = filled ? color : '#4A4A4A'
  const strokeWidth = filled ? 0 : 1.3
  const feature = '#141212'

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={{ opacity }}>
      {/* Heiligenschein */}
      <ellipse cx="12" cy="4.6" rx="5" ry="1.9" fill="none" stroke={haloStroke} strokeWidth={1.6} />

      {/* Kopf */}
      <circle cx="12" cy="14" r="8" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />

      {filled && (
        <>
          {/* sanft geschlossene Augen */}
          <path d="M8.3,12.6 Q9.6,10.9 10.9,12.6" stroke={feature} strokeWidth={1.4} strokeLinecap="round" fill="none" />
          <path d="M13.1,12.6 Q14.4,10.9 15.7,12.6" stroke={feature} strokeWidth={1.4} strokeLinecap="round" fill="none" />
          {/* Lächeln */}
          <path d="M9.3,17 Q12,19.2 14.7,17" stroke={feature} strokeWidth={1.5} strokeLinecap="round" fill="none" />
        </>
      )}
    </svg>
  )
}
