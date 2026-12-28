import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient from '../api/client'
import { useSEO } from '../hooks/useSEO'

export default function QuizzesPage() {
  const [items, setItems] = useState<{ id: number; title: string; description: string }[]>([])
  useSEO({ title: 'آزمون‌های کریپتو' })
  useEffect(() => {
    apiClient.get('/rewards/quizzes/').then((r) => setItems(r.data)).catch(() => {})
  }, [])

  return (
    <div className="container">
      <PageHero icon="quiz" title="آزمون‌ها" text="دانشت را محک بزن" />
      {items.length === 0 && <p>هنوز آزمونی ثبت نشده است.</p>}
      <div className="market-grid">
        {items.map((q) => (
          <div className="card" key={q.id}>
            <span className="icon-badge"><Icon name="quiz" size={30} /></span>
            <h3><Link to={`/quizzes/${q.id}`}>{q.title}</Link></h3>
            <p>{q.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
