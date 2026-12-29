import { Allocation } from '../components/Gauges'
import PageHero from '../components/PageHero'
import LoginGate from '../components/LoginGate'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient from '../api/client'
import NumberField from '../components/NumberField'
import { useAuth } from '../context/AuthContext'
import { usePrices } from '../hooks/usePrices'
import { useSEO } from '../hooks/useSEO'
import { usd } from '../utils/money'

interface Holding { id: number; coin: string; name: string; exchange: string; amount: string }

export default function PortfolioPage() {
  const { user } = useAuth()
  const { prices } = usePrices()
  const [items, setItems] = useState<Holding[]>([])
  const [coin, setCoin] = useState('bitcoin')
  const [amount, setAmount] = useState('')
  const [exchange, setExchange] = useState('')
  const [error, setError] = useState('')
  useSEO({ noindex: true, title: 'پورتفولیوی مجازی' })

  const load = () => apiClient.get<Holding[]>('/tools/holdings/').then((r) => setItems(r.data))
  useEffect(() => { if (user) load().catch(() => setError('دریافت اطلاعات ناموفق بود.')) }, [user])

  if (!user) return <LoginGate feature="portfolio" />

  const value = (h: Holding) => Number(h.amount) * Number(prices.find((p) => p.slug === h.coin)?.price_value ?? 0)
  const add = () => apiClient.post('/tools/holdings/', { coin, amount, exchange })
    .then(() => { setAmount(''); setError(''); return load() }).catch(() => setError('ثبت ناموفق بود. مقدار را بررسی کنید.'))

  return (
    <div className="container">
      <PageHero icon="portfolio" title="پورتفولیوی مجازی" text="همه‌ی دارایی‌ها در یک نگاه" />
      <h2>ارزش کل: <span dir="ltr">{usd(items.reduce((sum, h) => sum + value(h), 0))}</span></h2>
      <Allocation items={Object.entries(items.reduce<Record<string, number>>(
        (all, h) => ({ ...all, [h.name]: (all[h.name] ?? 0) + value(h) }), {}))} />
      <div className="market-grid">
        <label className="market-field">ارز
          <select className="market-select" value={coin} onChange={(e) => setCoin(e.target.value)}>
            {prices.map((p) => <option key={p.slug} value={p.slug}>{p.name_fa}</option>)}
          </select>
        </label>
        <NumberField label="مقدار" value={amount} onChange={setAmount} />
        <label className="market-field">صرافی
          <input className="market-select" maxLength={50} value={exchange} onChange={(e) => setExchange(e.target.value)} />
        </label>
        <button className="market-btn" onClick={add} disabled={!amount}>افزودن</button>
      </div>
      {error && <p>{error}</p>}
      <table className="market-table card">
        <tbody>
          {items.map((h) => (
            <tr key={h.id}>
              <td>{h.name}</td><td>{h.exchange}</td><td dir="ltr">{Number(h.amount)}</td><td dir="ltr">{usd(value(h))}</td>
              <td><button className="market-btn" onClick={() => apiClient.delete(`/tools/holdings/${h.id}/`).then(load)}>حذف</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
