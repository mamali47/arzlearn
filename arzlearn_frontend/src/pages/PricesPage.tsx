import Breadth from '../components/Breadth'
import PageHero from '../components/PageHero'
import { useState } from 'react'
import { usePrices } from '../hooks/usePrices'
import { useSEO } from '../hooks/useSEO'
import AlertButton from '../components/AlertButton'
import { PriceRow } from '../components/PriceWidget'
import '../components/PriceWidget.css'

export default function PricesPage() {
  const { prices, isLoading } = usePrices()
  const [query, setQuery] = useState('')
  useSEO({ title: 'قیمت لحظه‌ای ارزهای دیجیتال', description: 'قیمت دلاری ۱۰۰ ارز دیجیتال برتر در ارزلرن.' })

  const q = query.trim().toLowerCase()
  const list = prices.filter((p) => `${p.name_fa} ${p.symbol} ${p.slug}`.toLowerCase().includes(q))

  return (
    <div className="container">
      <PageHero icon="prices" title="قیمت لحظه‌ای ارزهای دیجیتال" text="صد ارز برتر با قیمت دلاری" />
      <input className="prices-search card" value={query} placeholder="جستجوی ارز..."
        onChange={(e) => setQuery(e.target.value)} />
      <Breadth prices={list} />
      <div className="price-widget card">
        {isLoading && prices.length === 0 ? (
          <p className="text-muted">در حال دریافت قیمت‌ها...</p>
        ) : (
          <ul className="price-widget__list prices-list">
            {list.map((p) => <PriceRow key={p.slug} price={p} action={<AlertButton slug={p.slug} name={p.name_fa} />} />)}
          </ul>
        )}
      </div>
      <p className="text-muted">
        داده‌ها از <a href="https://www.coingecko.com" target="_blank" rel="noreferrer">CoinGecko</a>
      </p>
    </div>
  )
}
