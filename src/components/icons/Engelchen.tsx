interface Props {
  filled?: boolean
  size?: number
  className?: string
}

/** Flügel-Icon – positive (Engel) Bewertungsseite, strukturelles Gegenstück zu Diablito. */
export default function Engelchen({ filled = true, size = 18, className }: Props) {
  const height = Math.round((size * 28) / 24)
  const color = filled ? '#D4AF37' : 'none'
  const stroke = filled ? 'none' : '#4A4A4A'
  const haloStroke = filled ? '#D4AF37' : '#4A4A4A'
  const strokeWidth = filled ? 0 : 1.3
  return (
    <svg width={size} height={height} viewBox="0 0 24 28" className={className}>
      <circle cx="12" cy="6" r="3.4" fill="none" stroke={haloStroke} strokeWidth={2} />
      <polygon points="12,11 2,8 5,13" fill={color} stroke={stroke} strokeWidth={strokeWidth} />
      <polygon points="12,13 3,15 6,19" fill={color} stroke={stroke} strokeWidth={strokeWidth} />
      <polygon points="12,11 22,8 19,13" fill={color} stroke={stroke} strokeWidth={strokeWidth} />
      <polygon points="12,13 21,15 18,19" fill={color} stroke={stroke} strokeWidth={strokeWidth} />
      <rect x="10.6" y="10" width="2.8" height="13" rx="1.4" fill={color} stroke={stroke} strokeWidth={strokeWidth} />
      <polygon points="9,22 15,22 12.5,26 11.5,26" fill={color} stroke={stroke} strokeWidth={strokeWidth} />
    </svg>
  )
}
