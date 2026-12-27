import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchMarket, type Market } from '../api/market'
import type { Price } from '../api/types'
import { usePrices } from '../hooks/usePrices'
import { useSEO } from '../hooks/useSEO'
import { usd } from '../utils/money'

function Movers({ title, list }: { title: string; list: Price[] }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {list.map((p) => (
        <p key={p.slug}>
          <Link to={`/price/${p.slug}`}>{p.name_fa}</Link>: <span dir="ltr">{p.change_percent}%</span>
        </p>
      ))}
    </div>
  )
}

export default function MarketPage() {
  const [market, setMarket] = useState<Market | null>(null)
  const { prices } = usePrices()
  useSEO({ title: 'داشبورد بازار ارز دیجیتال' })

  useEffect(() => {
    fetchMarket().then(setMarket).catch(() => {})
  }, [])

  const sorted = [...prices].sort((a, b) => Number(b.change_percent) - Number(a.change_percent))
  const s = market?.stats ?? {}
  const percent = (v?: number) => (v === undefined ? '—' : `${v.toFixed(1)}%`)
  const cards = [
    ['ارزش کل بازار', usd(s.market_cap)],
    ['حجم ۲۴ ساعته', usd(s.volume)],
    ['دامیننس بیت کوین', percent(s.btc)],
    ['دامیننس اتریوم', percent(s.eth)],
  ]
  const fng = market?.fear_greed

  return (
    <div className="container">
      <h1>داشبورد بازار</h1>
      <div className="market-grid">
        {cards.map(([label, value]) => (
          <div className="card" key={label}>
            <p className="text-muted">{label}</p>
            <strong dir="ltr">{value}</strong>
          </div>
        ))}
        {fng?.value !== undefined && (
          <div className="card">
            <p className="text-muted">شاخص ترس و طمع</p>
            <strong>{fng.value} از ۱۰۰ ({fng.label})</strong>
            <meter min={0} max={100} value={fng.value} style={{ width: '100%' }} />
            <small className="text-muted">منبع: Alternative.me</small>
          </div>
        )}
      </div>
      <div className="market-grid">
        <Movers title="بیشترین رشد" list={sorted.filter((p) => Number(p.change_percent) > 0).slice(0, 5)} />
        <Movers title="بیشترین ریزش" list={sorted.filter((p) => Number(p.change_percent) < 0).slice(-5).reverse()} />
        {!!market?.trending.length && (
          <div className="card">
            <h3>ترندهای بازار</h3>
            {market.trending.map((t) => <p key={t.id}>{t.name} ({t.symbol})</p>)}
          </div>
        )}
      </div>
      <p className="text-muted">داده‌ها از <a href="https://www.coingecko.com">CoinGecko</a></p>
    </div>
  )
}
