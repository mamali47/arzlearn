import type { Price } from '../api/types'

/** چند ارز سبز و چند ارز قرمز هستند */
export default function Breadth({ prices }: { prices: Price[] }) {
  if (!prices.length) return null
  const up = prices.filter((p) => p.is_positive_change).length
  return (
    <div className="card duel">
      <p><b style={{ color: '#22c55e' }}>{up} صعودی</b> | <b style={{ color: '#f43f5e' }}>{prices.length - up} نزولی</b></p>
      <i className="bar" style={{ width: '100%', background: `linear-gradient(to left, #22c55e ${(up / prices.length) * 100}%, #f43f5e 0)` }} />
    </div>
  )
}
