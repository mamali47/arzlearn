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
  useSEO({ title: 'هشدار قیمت' })

  const load = () => apiClient.get<Alert[]>('/tools/alerts/').then((r) => setItems(r.data))
  useEffect(() => { if (user) load().catch(() => {}) }, [user])

  if (!user) return <p className="container"><Link to="/login">برای استفاده وارد شوید</Link></p>

  const add = () => {
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission()
    apiClient.post('/tools/alerts/', { coin, direction, target })
      .then(() => { setTarget(''); setError(''); return load() }).catch(() => setError('ثبت ناموفق بود (حداکثر ۲۰ هشدار).'))
  }

  return (
    <div className="container">
      <h1>هشدار قیمت</h1>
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
      {items.map((a) => (
        <p key={a.id}>
          {a.name} {a.direction === 'above' ? 'بالاتر از' : 'پایین‌تر از'} <span dir="ltr">${Number(a.target)}</span>
          {a.triggered_at ? ' ✓ ارسال شد' : ''}{' '}
          <button className="market-btn" onClick={() => apiClient.delete(`/tools/alerts/${a.id}/`).then(load)}>حذف</button>
        </p>
      ))}
    </div>
  )
}
