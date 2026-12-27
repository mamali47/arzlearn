import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { addWatch, fetchWatchlist, removeWatch } from '../api/market'
import { useAuth } from '../context/AuthContext'

export default function WatchButton({ slug }: { slug: string }) {
  const { user } = useAuth()
  const [list, setList] = useState<string[]>([])

  useEffect(() => {
    if (user) fetchWatchlist().then(setList).catch(() => {})
  }, [user])

  if (!user) return <Link to="/login">برای افزودن به واچ‌لیست وارد شوید</Link>
  const saved = list.includes(slug)
  return (
    <button className="market-btn" onClick={() => (saved ? removeWatch : addWatch)(slug).then(setList).catch(() => {})}>
      {saved ? '★ حذف از واچ‌لیست' : '☆ افزودن به واچ‌لیست'}
    </button>
  )
}
