import PageHero from '../components/PageHero'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient from '../api/client'
import PayButton from '../components/PayButton'
import { useAuth } from '../context/AuthContext'
import { useSEO } from '../hooks/useSEO'

interface Book { id: number; title: string; description: string; price: number; cover: string | null; owned: boolean }

export default function BooksPage() {
  const { user } = useAuth()
  const [books, setBooks] = useState<Book[]>([])
  const [error, setError] = useState('')
  useSEO({ title: 'کتاب‌های آموزشی ارزلرن' })
  useEffect(() => {
    apiClient.get<Book[]>('/extras/books/').then((r) => setBooks(r.data)).catch(() => {})
  }, [user])

  const download = (id: number) => apiClient.get(`/extras/books/${id}/download/`, { responseType: 'blob' })
    .then((r) => {
      const link = document.createElement('a')
      link.href = URL.createObjectURL(r.data)
      link.download = `book-${id}.pdf`
      link.click()
      URL.revokeObjectURL(link.href)
    })
    .catch(() => setError('دانلود ناموفق بود.'))

  return (
    <div className="container">
      <PageHero icon="glossary" title="کتاب‌های آموزشی" text="یادگیری عمیق‌تر با کتاب‌های ارزلرن" />
      {error && <p>{error}</p>}
      {books.length === 0 && <p>به‌زودی.</p>}
      <div className="market-grid">
        {books.map((b) => (
          <div className="card" key={b.id}>
            {b.cover ? <img src={b.cover} alt={b.title} style={{ maxWidth: '100%' }} /> : <div className="cover">{b.title}</div>}
            <h3>{b.title}</h3>
            <p>{b.description}</p>
            <p>{b.price ? `${b.price.toLocaleString('fa-IR')} تومان` : 'رایگان'}</p>
            {!user ? <Link to="/login">برای دریافت وارد شوید</Link>
              : b.owned ? <button className="market-btn" onClick={() => download(b.id)}>دانلود PDF</button>
                : <PayButton kind="book" id={b.id} label="خرید" />}
          </div>
        ))}
      </div>
    </div>
  )
}
