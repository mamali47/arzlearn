import PageHero from '../components/PageHero'
import LoginGate from '../components/LoginGate'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient from '../api/client'
import NumberField from '../components/NumberField'
import { useAuth } from '../context/AuthContext'
import { usePrices } from '../hooks/usePrices'
import { useSEO } from '../hooks/useSEO'
import type { Alert } from '../components/AlertWatcher'

export default function AlertsPage() {
  const { user } = useAuth()
  const { prices } = usePrices()
  const [items, setItems] = useState<Alert[]>([])
  const [coin, setCoin] = useState('bitcoin')
  const [direction, setDirection] = useState('above')
  const [target, setTarget] = useState('')
  const [error, setError] = useState('')
  useSEO({ noindex: true, title: 'هشدار قیمت' })

  const load = () => apiClient.get<Alert[]>('/tools/alerts/').then((r) => setItems(r.data))
  useEffect(() => { if (user) load().catch(() => {}) }, [user])

  if (!user) return <LoginGate feature="bell" />

  const add = () => {
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission()
    apiClient.post('/tools/alerts/', { coin, direction, target })
      .then(() => { setTarget(''); setError(''); return load() }).catch(() => setError('ثبت ناموفق بود (حداکثر ۲۰ هشدار).'))
  }

  return (
    <div className="container">
      <PageHero icon="bell" title="هشدار قیمت" text="وقتی قیمت رسید خبرت می‌کنیم" />
      <div className="market-grid">
        <select className="market-select" aria-label="ارز" value={coin} onChange={(e) => setCoin(e.target.value)}>
          {prices.map((p) => <option key={p.slug} value={p.slug}>{p.name_fa}</option>)}
        </select>
        <select className="market-select" aria-label="شرط" value={direction} onChange={(e) => setDirection(e.target.value)}>
          <option value="above">بالاتر از</option><option value="below">پایین‌تر از</option>
        </select>
        <NumberField label="قیمت (دلار)" value={target} onChange={setTarget} />
        <button className="market-btn" onClick={add} disabled={!target}>ثبت هشدار</button>
      </div>
      {error && <p>{error}</p>}
      <div className="market-grid">
        {items.map((a) => {
          const coin = prices.find((p) => p.slug === a.coin)
          const now = Number(coin?.price_value ?? 0)
          const goal = Number(a.target)
          const near = a.triggered_at ? 100 : now && goal ? (Math.min(now, goal) / Math.max(now, goal)) * 100 : 0
          return (
            <div className="card stat" key={a.id}>
              {coin && <img src={coin.image_url} alt="" width="40" height="40" />}
              <h3>{a.name}</h3>
              <p>{a.direction === 'above' ? 'بالاتر از' : 'پایین‌تر از'} <b dir="ltr">${goal}</b></p>
              <div className="track"><i className="bar" style={{ width: `${near}%` }} /></div>
              <p className="text-muted">{a.triggered_at ? 'ارسال شد ✓' : `فاصله تا هدف: ${(100 - near).toFixed(1)}%`}</p>
              <button className="market-btn" onClick={() => apiClient.delete(`/tools/alerts/${a.id}/`).then(load)}>حذف</button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
