interface Props {
  filled?: boolean
  size?: number
  className?: string
}

/** Mini-Dreizack-Icon – negative (Teufel) Bewertungsseite, abgeleitet vom großen Marken-Logo. */
export default function Diablito({ filled = true, size = 18, className }: Props) {
  const height = Math.round((size * 28) / 24)
  const color = filled ? '#D4AF37' : 'none'
  const stroke = filled ? 'none' : '#4A4A4A'
  const strokeWidth = filled ? 0 : 1.3
  return (
    <svg width={size} height={height} viewBox="0 0 24 28" className={className}>
      <rect x="10.7" y="2" width="2.6" height="11" rx="1.3" fill={color} stroke={stroke} strokeWidth={strokeWidth} transform="rotate(-20 12 13)" />
      <rect x="10.7" y="2" width="2.6" height="11" rx="1.3" fill={color} stroke={stroke} strokeWidth={strokeWidth} transform="rotate(20 12 13)" />
      <rect x="10.4" y="2" width="3.2" height="21" rx="1.6" fill={color} stroke={stroke} strokeWidth={strokeWidth} />
      <rect x="7.5" y="11.3" width="9" height="2.2" rx="1.1" fill={color} stroke={stroke} strokeWidth={strokeWidth} />
      <polygon points="8,23 16,23 13.5,27 10.5,27" fill={color} stroke={stroke} strokeWidth={strokeWidth} />
    </svg>
  )
}
