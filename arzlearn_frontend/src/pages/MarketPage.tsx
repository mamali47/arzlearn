import PageHero from '../components/PageHero'
import { useEffect, useState } from 'react'
import Link from '../components/SiteLink'
import { fetchMarket, type Market } from '../api/market'
import { Donut, FearGauge } from '../components/Gauges'
import type { Price } from '../api/types'
import { usePrices } from '../hooks/usePrices'
import { useSEO } from '../hooks/useSEO'

function Movers({ title, list, color }: { title: string; list: Price[]; color: string }) {
  const max = Math.max(1, ...list.map((p) => Math.abs(Number(p.change_percent))))
  return (
    <div className="card">
      <h3>{title}</h3>
      {list.map((p) => (
        <Link className="mover" key={p.slug} to={`/price/${p.slug}`}>
          <img src={p.image_url} alt="" width="28" height="28" />
          <span>{p.name_fa}</span>
          <b dir="ltr" style={{ color }}>{p.change_percent}%</b>
          <i style={{ width: `${(Math.abs(Number(p.change_percent)) / max) * 100}%`, background: color }} />
        </Link>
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
  const compact = (v?: number) =>
    v === undefined ? '—' : `$${new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 }).format(v)}`
  const fng = market?.fear_greed

  return (
    <div className="container">
      <PageHero icon="market" title="داشبورد بازار" text="نبض بازار در یک صفحه" />
      <div className="market-grid">
        <div className="card stat"><p>ارزش کل بازار</p><strong dir="ltr">{compact(s.market_cap)}</strong></div>
        <div className="card stat"><p>حجم ۲۴ ساعته</p><strong dir="ltr">{compact(s.volume)}</strong></div>
      </div>
      <div className="market-grid">
        {s.btc !== undefined && <div className="card stat"><p>دامیننس بیت کوین</p><Donut value={s.btc} label="بیت کوین" color="#f7931a" /></div>}
        {s.eth !== undefined && <div className="card stat"><p>دامیننس اتریوم</p><Donut value={s.eth} label="اتریوم" /></div>}
        {fng?.value !== undefined && (
          <div className="card stat">
            <p>شاخص ترس و طمع</p>
            <FearGauge value={fng.value} />
            <small className="text-muted">منبع: Alternative.me</small>
          </div>
        )}
      </div>
      <div className="market-grid">
        <Movers title="بیشترین رشد" color="#22c55e" list={sorted.filter((p) => Number(p.change_percent) > 0).slice(0, 5)} />
        <Movers title="بیشترین ریزش" color="#f43f5e" list={sorted.filter((p) => Number(p.change_percent) < 0).slice(-5).reverse()} />
        {!!market?.trending.length && (
          <div className="card">
            <h3>ترندهای بازار</h3>
            {market.trending.map((t, i) => (
              <p className="trend" key={t.id}><b>{i + 1}</b> {t.name} <small className="text-muted">{t.symbol}</small></p>
            ))}
          </div>
        )}
      </div>
      <p className="text-muted">داده‌ها از <a href="https://www.coingecko.com">CoinGecko</a></p>
    </div>
  )
}
