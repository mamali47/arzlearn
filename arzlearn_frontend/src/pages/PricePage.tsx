import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { fetchPrice } from '../api/endpoints'
import type { Price } from '../api/types'
import { useSEO } from '../hooks/useSEO'
import { usd } from '../utils/money'
import AlertButton from '../components/AlertButton'
import CandleChart from '../components/CandleChart'
import WatchButton from '../components/WatchButton'
import Breadcrumb from '../components/Breadcrumb'
import './PricePage.css'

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
    enabled: !!price,
    title,
    description: price ? `قیمت ${price.name_fa} (${price.symbol}) به دلار در ارزلرن.` : undefined,
  })

  if (!price) {
    return <p className="page-empty">{failed ? 'ارز مورد نظر یافت نشد.' : 'در حال دریافت قیمت...'}</p>
  }

  return (
    <div className="price-page">
      <Breadcrumb items={[{ label: title }]} />
      <div className="container coin">
        <header className="coin__head card">
          <img src={price.image_url} alt="" width="56" height="56" />
          <div>
            <h1>{title}</h1>
            <span className="text-muted">{price.symbol} | رتبه {price.rank ?? '—'}</span>
          </div>
          <div className="coin__price">
            <strong dir="ltr">{usd(price.price_value)}</strong>
            <span className={price.is_positive_change ? 'up' : 'down'}>
              {price.is_positive_change ? '▲' : '▼'} {Math.abs(Number(price.change_percent))}%
            </span>
          </div>
        </header>
        <div className="market-grid">
          <div className="card"><p className="text-muted">ارزش بازار</p><strong dir="ltr">{usd(price.market_cap)}</strong></div>
          <div className="card"><p className="text-muted">حجم ۲۴ ساعته</p><strong dir="ltr">{usd(price.volume_24h)}</strong></div>
          <div className="card"><WatchButton slug={price.slug} /> <AlertButton slug={price.slug} name={price.name_fa} /></div>
        </div>
        <CandleChart slug={price.slug} />
        {price.description && <p>{price.description}</p>}
      </div>
    </div>
  )
}
