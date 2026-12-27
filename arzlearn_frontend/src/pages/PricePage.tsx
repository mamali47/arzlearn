import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { fetchPrice } from '../api/endpoints'
import type { Price } from '../api/types'
import { useSEO } from '../hooks/useSEO'
import { usd } from '../utils/money'
import WatchButton from '../components/WatchButton'
import Breadcrumb from '../components/Breadcrumb'
import './PricePage.css'

function Chart({ points }: { points: number[] }) {
  if (points.length < 2) return null
  const min = Math.min(...points)
  const range = Math.max(...points) - min || 1
  const line = points
    .map((v, i) => `${(i / (points.length - 1)) * 600},${190 - ((v - min) / range) * 180}`)
    .join(' ')
  return (
    <div className="card">
      <h2>نمودار ۷ روز اخیر</h2>
      <svg viewBox="0 0 600 200" width="100%" role="img" aria-label="نمودار قیمت ۷ روز اخیر">
        <polyline points={line} fill="none" stroke="var(--color-primary)" strokeWidth="2" />
      </svg>
    </div>
  )
}

export default function PricePage() {
  const { slug = '' } = useParams<{ slug: string }>()
  const [price, setPrice] = useState<Price | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setPrice(null)
    setFailed(false)
    const load = () => fetchPrice(slug).then(setPrice).catch(() => setFailed(true))
    load()
    const timer = window.setInterval(load, 60000)
    return () => window.clearInterval(timer)
  }, [slug])

  const title = price ? `قیمت ${price.name_fa} امروز` : 'قیمت لحظه‌ای'
  useSEO({
    title,
    description: price ? `قیمت ${price.name_fa} (${price.symbol}) به دلار در ارزلرن.` : undefined,
  })

  if (!price) {
    return <p className="page-empty">{failed ? 'ارز مورد نظر یافت نشد.' : 'در حال دریافت قیمت...'}</p>
  }

  return (
    <div className="price-page">
      <Breadcrumb items={[{ label: title }]} />
      <div className="container price-page__content">
        <h1>{title}</h1>
        <div className="price-page__value-box card">
          <span className="price-page__value" dir="ltr">{usd(price.price_value)}</span>
          <span className={`price-page__change ${price.is_positive_change ? 'up' : 'down'}`}>
            {price.is_positive_change ? '▲' : '▼'} {Math.abs(Number(price.change_percent))}%
          </span>
        </div>
        <p>ارزش بازار: <span dir="ltr">{usd(price.market_cap)}</span></p>
        <p>حجم معاملات ۲۴ ساعته: <span dir="ltr">{usd(price.volume_24h)}</span></p>
        <WatchButton slug={price.slug} />
        <Chart points={price.sparkline ?? []} />
        {price.description && <p>{price.description}</p>}
      </div>
    </div>
  )
}
