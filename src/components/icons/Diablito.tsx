interface Props {
  filled?: boolean
  size?: number
  className?: string
  color?: string
  opacity?: number
}

/** Teufelsfratze – negative (Teufel) Bewertungsseite: Hörner, finstere Brauen, Grinsen. */
export default function Diablito({ filled = true, size = 18, className, color = '#8C0F26', opacity = 1 }: Props) {
  const fill = filled ? color : 'none'
  const stroke = filled ? 'none' : '#4A4A4A'
  const strokeWidth = filled ? 0 : 1.3
  const feature = '#141212'

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={{ opacity }}>
      {/* Hörner */}
      <polygon points="4,8 8,8.5 3.2,1.5" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
      <polygon points="20,8 16,8.5 20.8,1.5" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />

      {/* Kopf mit spitzem Kinn (Bart) */}
      <path
        d="M4,13 C4,8 7.5,5 12,5 C16.5,5 20,8 20,13 C20,18 16,22 12,23 C8,22 4,18 4,13 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />

      {filled && (
        <>
          {/* finstere Augenbrauen */}
          <path d="M7.2,10.3 L11,12" stroke={feature} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          <path d="M16.8,10.3 L13,12" stroke={feature} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          {/* Augen */}
          <circle cx="9.2" cy="13.6" r="1.1" fill={feature} />
          <circle cx="14.8" cy="13.6" r="1.1" fill={feature} />
          {/* Grinsen mit Zähnen */}
          <path
            d="M8,16.6 L17,16.6 L17,17.3 L15.5,19.2 L14,17.3 L12.5,19.2 L11,17.3 L9.5,19.2 L8,17.3 Z"
            fill={feature}
          />
        </>
      )}
    </svg>
  )
}
