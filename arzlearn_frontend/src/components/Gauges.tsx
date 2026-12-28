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

const COLORS = ['#8b6dff', '#22d3ee', '#f7931a', '#22c55e', '#f43f5e', '#94a3b8']

/** سهم هر دارایی از کل؛ بعد از پنج مورد بزرگ، بقیه «سایر» می‌شوند. */
export function Allocation({ items }: { items: [string, number][] }) {
  const total = items.reduce((sum, [, v]) => sum + v, 0)
  if (!total) return null
  const sorted = [...items].sort((a, b) => b[1] - a[1])
  const top = sorted.slice(0, 5)
  if (sorted.length > 5) top.push(['سایر', sorted.slice(5).reduce((sum, [, v]) => sum + v, 0)])
  let start = 0
  return (
    <div className="card split">
      <svg className="donut" viewBox="0 0 120 120" aria-hidden="true">
        {top.map(([name, value], i) => {
          const part = (value / total) * 100
          const offset = -start
          start += part
          return <circle key={name} cx="60" cy="60" r="45" fill="none" stroke={COLORS[i]} strokeWidth="20"
            pathLength="100" strokeDasharray={`${part} 100`} strokeDashoffset={offset} />
        })}
      </svg>
      <div className="legend">
        {top.map(([name, value], i) => (
          <p key={name}><span><i style={{ background: COLORS[i] }} />{name}</span><b dir="ltr">{((value / total) * 100).toFixed(1)}%</b></p>
        ))}
      </div>
    </div>
  )
}

/** منحنی سود و زیان تجمعی */
export function Equity({ values }: { values: number[] }) {
  if (values.length < 2) return null
  let sum = 0
  const points = [0, ...values.map((v) => (sum += v))]
  const min = Math.min(...points)
  const range = Math.max(...points) - min || 1
  const line = points.map((v, i) => `${(i / (points.length - 1)) * 600},${170 - ((v - min) / range) * 150}`).join(' ')
  return (
    <div className="card split">
      <p>روند سود و زیان معاملات این صفحه</p>
      <svg viewBox="0 0 600 190" role="img" aria-label="منحنی سود تجمعی">
        <polygon points={`0,190 ${line} 600,190`} fill="#8b6dff" opacity=".18" />
        <polyline points={line} fill="none" stroke={sum >= 0 ? '#22c55e' : '#f43f5e'} strokeWidth="4" />
      </svg>
    </div>
  )
}
