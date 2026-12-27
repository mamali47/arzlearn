import { useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function AlertButton({ slug, name }: { slug: string; name: string }) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [direction, setDirection] = useState('above')
  const [target, setTarget] = useState('')
  const [message, setMessage] = useState('')

  const save = () => {
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission()
    apiClient.post('/tools/alerts/', { coin: slug, direction, target })
      .then(() => { setTarget(''); setMessage('هشدار ثبت شد ✓') })
      .catch(() => setMessage('ثبت ناموفق بود (حداکثر ۲۰ هشدار).'))
  }

  return (
    <>
      <button type="button" className="market-btn" aria-label={`هشدار قیمت ${name}`} aria-expanded={open}
        onClick={() => { setOpen(!open); setMessage('') }}>🔔</button>
      {open && (
        <div className="alert-form">
          {!user ? <Link to="/login">برای تنظیم هشدار وارد شوید</Link> : (
            <>
              <select className="market-select" aria-label="شرط" value={direction} onChange={(e) => setDirection(e.target.value)}>
                <option value="above">بالاتر از</option><option value="below">پایین‌تر از</option>
              </select>
              <input className="market-select" type="number" min="0" step="any" dir="ltr" placeholder="قیمت (دلار)"
                value={target} onChange={(e) => setTarget(e.target.value)} />
              <button type="button" className="market-btn" onClick={save} disabled={!target}>ثبت</button>
              <Link to="/alerts">همه هشدارها</Link>
              <span role="status">{message}</span>
            </>
          )}
        </div>
      )}
    </>
  )
}
