import Breadth from '../components/Breadth'
import PageHero from '../components/PageHero'
import LoginGate from '../components/LoginGate'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchWatchlist } from '../api/market'
import { PriceRow } from '../components/PriceWidget'
import '../components/PriceWidget.css'
import { useAuth } from '../context/AuthContext'
import { usePrices } from '../hooks/usePrices'
import { useSEO } from '../hooks/useSEO'

export default function WatchlistPage() {
  const { user } = useAuth()
  const { prices } = usePrices()
  const [slugs, setSlugs] = useState<string[]>([])
  useSEO({ noindex: true, title: 'واچ‌لیست من' })

  useEffect(() => {
    if (user) fetchWatchlist().then(setSlugs).catch(() => {})
  }, [user])

  if (!user) return <LoginGate feature="star" />

  const mine = prices.filter((p) => slugs.includes(p.slug))
  return (
    <div className="container">
      <PageHero icon="star" title="واچ‌لیست من" text="ارزهای منتخب تو" />
      <Breadth prices={mine} />
      {!user ? (
        <p><Link to="/login">برای دیدن واچ‌لیست وارد شوید</Link></p>
      ) : mine.length === 0 ? (
        <p>هنوز ارزی اضافه نکرده‌اید. از <Link to="/prices">صفحه قیمت‌ها</Link> یک ارز را باز کنید.</p>
      ) : (
        <div className="price-widget card">
          <ul className="price-widget__list">{mine.map((p) => <PriceRow key={p.slug} price={p} />)}</ul>
        </div>
      )}
    </div>
  )
}
