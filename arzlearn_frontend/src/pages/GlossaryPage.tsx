import PageHero from '../components/PageHero'
import { useEffect, useState } from 'react'
import apiClient from '../api/client'
import { useSEO } from '../hooks/useSEO'

interface Term { id: number; title: string; english: string; definition: string }

export default function GlossaryPage() {
  const [terms, setTerms] = useState<Term[] | null>(null)
  const [query, setQuery] = useState('')
  useSEO({ title: 'واژه‌نامه کریپتو' })

  useEffect(() => {
    apiClient.get<Term[]>('/glossary/').then((r) => setTerms(r.data)).catch(() => setTerms([]))
  }, [])

  const q = query.trim().toLowerCase()
  const list = (terms ?? []).filter((t) => `${t.title} ${t.english}`.toLowerCase().includes(q))

  return (
    <div className="container">
      <PageHero icon="glossary" title="واژه‌نامه کریپتو" text="زبان بازار را یاد بگیر" />
      <input className="market-select" placeholder="جستجوی اصطلاح..." value={query} onChange={(e) => setQuery(e.target.value)} />
      {terms === null ? <p>در حال بارگذاری...</p> : list.length === 0 ? <p>اصطلاحی پیدا نشد.</p> : null}
      <div className="market-grid">
        {list.map((t) => (
          <div className="card" key={t.id}>
            <span className="letter">{t.title[0]}</span>
            <h3>{t.title} {t.english && <small className="text-muted" dir="ltr">{t.english}</small>}</h3>
            <p>{t.definition}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
