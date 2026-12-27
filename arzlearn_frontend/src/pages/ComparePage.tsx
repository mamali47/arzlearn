import { useState } from 'react'
import type { Price } from '../api/types'
import { usePrices } from '../hooks/usePrices'
import { useSEO } from '../hooks/useSEO'
import { usd } from '../utils/money'

const ROWS: [string, (p: Price) => string][] = [
  ['قیمت', (p) => usd(p.price_value)],
  ['تغییر ۲۴ ساعته', (p) => `${p.change_percent}%`],
  ['حجم ۲۴ ساعته', (p) => usd(p.volume_24h)],
  ['ارزش بازار', (p) => usd(p.market_cap)],
  ['رتبه', (p) => String(p.rank ?? '—')],
]

export default function ComparePage() {
  const { prices } = usePrices()
  const [picked, setPicked] = useState(['bitcoin', 'ethereum'])
  useSEO({ title: 'مقایسه ارزهای دیجیتال' })
  const coins = picked.map((slug) => prices.find((p) => p.slug === slug))

  return (
    <div className="container">
      <h1>مقایسه ارزها</h1>
      <div className="market-grid">
        {picked.map((value, i) => (
          <select key={i} className="market-select" value={value} aria-label={`ارز ${i + 1}`}
            onChange={(e) => setPicked(picked.map((old, j) => (j === i ? e.target.value : old)))}>
            {prices.map((p) => <option key={p.slug} value={p.slug}>{p.name_fa} ({p.symbol})</option>)}
          </select>
        ))}
      </div>
      <table className="market-table card">
        <thead>
          <tr><th />{coins.map((c, i) => <th key={i}>{c?.name_fa ?? '—'}</th>)}</tr>
        </thead>
        <tbody>
          {ROWS.map(([label, get]) => (
            <tr key={label}>
              <th>{label}</th>
              {coins.map((c, i) => <td key={i} dir="ltr">{c ? get(c) : '—'}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
