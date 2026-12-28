export function Donut({ value, label, color = '#8b6dff' }: { value: number; label: string; color?: string }) {
  const part = Math.min(Math.max(value, 0), 100)
  return (
    <svg className="donut" viewBox="0 0 120 120" role="img" aria-label={`${label}: ${part.toFixed(1)}%`}>
      <circle cx="60" cy="60" r="48" fill="none" stroke="var(--color-border)" strokeWidth="13" />
      <circle cx="60" cy="60" r="48" fill="none" stroke={color} strokeWidth="13" strokeLinecap="round"
        pathLength="100" strokeDasharray={`${part} 100`} transform="rotate(-90 60 60)" />
      <text x="60" y="66" textAnchor="middle" direction="ltr">{part.toFixed(1)}%</text>
    </svg>
  )
}

export function FearGauge({ value }: { value: number }) {
  const zones = ['#f43f5e', '#fb923c', '#facc15', '#a3e635', '#22c55e']
  const names = ['ترس شدید', 'ترس', 'خنثی', 'طمع', 'طمع شدید']
  const name = names[Math.min(Math.floor(value / 20), 4)]
  return (
    <svg className="gauge" viewBox="0 0 200 135" role="img" aria-label={`ترس و طمع ${value} از ۱۰۰، ${name}`}>
      {zones.map((color, i) => (
        <path key={color} d="M20 100a80 80 0 0 1 160 0" fill="none" stroke={color} strokeWidth="16"
          pathLength="100" strokeDasharray="19 81" strokeDashoffset={-i * 20} />
      ))}
      <path d="M100 100H40" stroke="currentColor" strokeWidth="4" strokeLinecap="round" transform={`rotate(${value * 1.8} 100 100)`} />
      <circle cx="100" cy="100" r="8" fill="currentColor" />
      <text x="100" y="130" textAnchor="middle">{value} | {name}</text>
    </svg>
  )
}
