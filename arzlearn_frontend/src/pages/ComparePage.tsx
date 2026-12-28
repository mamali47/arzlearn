import { useState } from 'react'
import PageHero from '../components/PageHero'
import type { Price } from '../api/types'
import { usePrices } from '../hooks/usePrices'
import { useSEO } from '../hooks/useSEO'
import { usd } from '../utils/money'

const ROWS: [string, (p: Price) => number, (v: number) => string][] = [
  ['قیمت', (p) => Number(p.price_value), usd],
  ['تغییر ۲۴ ساعته', (p) => Number(p.change_percent), (v) => `${v}%`],
  ['حجم ۲۴ ساعته', (p) => Number(p.volume_24h ?? 0), usd],
  ['ارزش بازار', (p) => Number(p.market_cap ?? 0), usd],
]

export default function ComparePage() {
  const { prices } = usePrices()
  const [picked, setPicked] = useState(['bitcoin', 'ethereum'])
  useSEO({ title: 'مقایسه ارزهای دیجیتال' })
  const coins = picked.map((slug) => prices.find((p) => p.slug === slug))

  return (
    <div className="container">
      <PageHero icon="compare" title="مقایسه ارزها" text="دو ارز را رو در رو ببین" />
      <div className="versus">
        {picked.map((value, i) => (
          <div className="card" key={i} style={{ order: i * 2 }}>
            {coins[i] && <img src={coins[i]!.image_url} alt="" width="64" height="64" />}
            <select className="market-select" value={value} aria-label={`ارز ${i + 1}`}
              onChange={(e) => setPicked(picked.map((old, j) => (j === i ? e.target.value : old)))}>
              {prices.map((p) => <option key={p.slug} value={p.slug}>{p.name_fa} ({p.symbol})</option>)}
            </select>
          </div>
        ))}
        <b style={{ order: 1 }}>VS</b>
      </div>
      {coins[0] && coins[1] && ROWS.map(([label, get, format]) => {
        const values = coins.map((c) => get(c!))
        const max = Math.max(...values.map(Math.abs)) || 1
        return (
          <div className="card duel" key={label}>
            <p className="text-muted">{label}</p>
            <div>
              {values.map((v, i) => (
                <span key={i}>
                  <b dir="ltr">{format(v)}</b>
                  <i style={{ width: `${(Math.abs(v) / max) * 100}%`, ...(v < 0 && { background: '#f43f5e' }) }} />
                </span>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
