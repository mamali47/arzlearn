import { useState } from 'react'
import apiClient from '../api/client'

export default function PayButton({ kind, id, label }: { kind: 'journal' | 'retake' | 'book'; id?: number; label: string }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const pay = () => {
    setBusy(true)
    apiClient.post<{ url: string }>('/payments/start/', { kind, id })
      .then((r) => window.location.assign(r.data.url))
      .catch((e) => { setError(e.response?.data?.detail ?? 'پرداخت ناموفق بود.'); setBusy(false) })
  }
  return (
    <>
      <button type="button" className="market-btn market-btn--primary" onClick={pay} disabled={busy}>{label}</button>
      {error && <span role="alert"> {error}</span>}
    </>
  )
}
