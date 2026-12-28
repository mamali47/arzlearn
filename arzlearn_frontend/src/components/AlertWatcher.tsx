import { useEffect } from 'react'
import apiClient from '../api/client'
import { useAuth } from '../context/AuthContext'

export interface Alert { id: number; coin: string; name: string; direction: string; target: string; triggered_at: string | null }

/** تا وقتی سایت باز است، برای هشدارهای فعال‌شده نوتیف مرورگر نشان می‌دهد. */
export default function AlertWatcher() {
  const { user } = useAuth()
  useEffect(() => {
    if (!user || !('Notification' in window)) return
    const started = Date.now()
    const shown = new Set<number>()
    const check = () => {
      if (Notification.permission !== 'granted') return
      apiClient.get<Alert[]>('/tools/alerts/').then((r) => r.data.forEach((a) => {
        if (a.triggered_at && Date.parse(a.triggered_at) > started && !shown.has(a.id)) {
          shown.add(a.id)
          try {
            new Notification('هشدار قیمت ارزلرن', { body: `${a.name} به قیمت هدف رسید.`, tag: `alert-${a.id}` })
          } catch { /* بعضی مرورگرهای موبایل پشتیبانی نمی‌کنند */ }
        }
      })).catch(() => {})
    }
    const timer = window.setInterval(check, 60000)
    return () => window.clearInterval(timer)
  }, [user])
  return null
}
