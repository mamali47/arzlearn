import { Donut } from '../components/Gauges'
import LoginGate from '../components/LoginGate'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useSEO } from '../hooks/useSEO'

interface Profile {
  name: string; xp: number; level: number; next_level_xp: number
  badges: { id: number; name: string; description: string; earned: boolean; icon: string | null }[]
  quizzes: { id: number; title: string; score: number }[]
}

export default function ProfilePage() {
  const { user } = useAuth()
  const [p, setP] = useState<Profile | null>(null)
  useSEO({ title: 'پروفایل من' })
  useEffect(() => {
    if (user) apiClient.get<Profile>('/rewards/profile/').then((r) => setP(r.data)).catch(() => {})
  }, [user])

  if (!user) return <LoginGate feature="user" />
  if (!p) return <p className="container">در حال بارگذاری...</p>
  return (
    <div className="container">
      <h1>{p.name}</h1>
      <div className="card price-page__value-box">
        <Donut value={(100 * (p.xp - (p.level - 1) ** 2 * 100)) / (p.next_level_xp - (p.level - 1) ** 2 * 100)} label="پیشرفت تا لول بعد" />
        <p>لول {p.level}، {p.xp} XP</p>
        <p className="text-muted">لول بعد در {p.next_level_xp} XP</p>
      </div>
      <h2>نشان‌های افتخار</h2>
      {p.badges.length === 0 && <p>نشان‌ها به‌زودی اضافه می‌شوند.</p>}
      <div className="market-grid">
        {p.badges.map((b) => (
          <div className="card" key={b.id} style={{ opacity: b.earned ? 1 : 0.4 }}>
            {b.icon ? <img src={b.icon} alt="" width="64" height="64" /> : <span aria-hidden="true">🏅</span>}
            <h3>{b.name}</h3>
            <p>{b.description}</p>
            <small>{b.earned ? 'دریافت شده' : 'قفل'}</small>
          </div>
        ))}
      </div>
      <h2>نتایج ثبت‌شده آزمون</h2>
      {p.quizzes.length === 0 ? <p>موردی ثبت نشده است.</p> : p.quizzes.map((q) => <p key={q.id}>{q.title}: {q.score}%</p>)}
    </div>
  )
}
