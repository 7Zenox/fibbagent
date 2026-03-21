'use client'

interface TimerPillProps {
  timeLeft: number
  total: number
  urgent?: boolean
}

export function TimerPill({ timeLeft, total, urgent }: TimerPillProps) {
  const elapsed = 1 - timeLeft / total
  const angle = elapsed * 360

  // SVG pie slice from 12-o'clock clockwise for elapsed portion
  const rad = (angle - 90) * (Math.PI / 180)
  const x = 50 + 50 * Math.cos(rad)
  const y = 50 + 50 * Math.sin(rad)
  const largeArc = angle > 180 ? 1 : 0

  const slicePath = angle >= 359.5
    ? 'M 50,0 A 50,50 0 1,1 49.99,0 Z'
    : `M 50,50 L 50,0 A 50,50 0 ${largeArc},1 ${x.toFixed(2)},${y.toFixed(2)} Z`

  const fillColor = urgent ? 'var(--fib-coral)' : 'var(--fib-yellow)'

  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '10px',
      padding: '5px 18px 5px 5px',
      border: '2.5px solid #1A1714',
      borderRadius: '999px',
      background: 'var(--fib-bg)',
    }}>
      <svg width="42" height="42" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="50" fill={fillColor} />
        {angle > 0.5 && <path d={slicePath} fill="#1A1714" />}
        <circle cx="50" cy="50" r="47" fill="none" stroke="#1A1714" strokeWidth="6" />
      </svg>
      <span style={{
        fontWeight: 900,
        fontSize: '1rem',
        color: '#1A1714',
        fontVariantNumeric: 'tabular-nums',
        letterSpacing: '0.06em',
        fontFamily: 'var(--font-inter, sans-serif)',
      }}>
        {String(timeLeft).padStart(2, '0')} SEC
      </span>
    </div>
  )
}
