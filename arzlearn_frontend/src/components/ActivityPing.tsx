import { useEffect } from 'react'
import apiClient from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function ActivityPing() {
  const { user } = useAuth()
  useEffect(() => {
    if (!user) return
    const ping = () => {
      if (document.visibilityState === 'visible') apiClient.post('/rewards/ping/').catch(() => {})
    }
    ping()
    const timer = window.setInterval(ping, 60000)
    return () => window.clearInterval(timer)
  }, [user])
  return null
}
