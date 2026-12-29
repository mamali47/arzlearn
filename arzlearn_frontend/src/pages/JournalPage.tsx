import { Equity } from '../components/Gauges'
import PageHero from '../components/PageHero'
import LoginGate from '../components/LoginGate'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient from '../api/client'
import PayButton from '../components/PayButton'
import { useAuth } from '../context/AuthContext'
import { useSEO } from '../hooks/useSEO'

interface Trade { id: number; symbol: string; side: string; entry: string; exit: string | null; quantity: string; date: string; note: string; pnl: number | null }
interface Summary {
  premium: boolean; used: number; limit: number
  stats?: { closed: number; wins: number; losses: number; win_rate: number; avg_win: number; avg_loss: number; total: number }
}
const EMPTY = { symbol: '', side: 'long', entry: '', exit: '', quantity: '', date: new Date().toLocaleDateString('en-CA'), note: '' }
const FIELDS = [['symbol', 'نماد', 'text'], ['entry', 'قیمت ورود', 'number'], ['exit', 'قیمت خروج (اختیاری)', 'number'],
  ['quantity', 'تعداد واحد ارز (نه دلار، نه لات)', 'number'], ['date', 'تاریخ', 'date'], ['note', 'یادداشت', 'text']] as const

export default function JournalPage() {
  const { user } = useAuth()
  const [trades, setTrades] = useState<Trade[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [form, setForm] = useState(EMPTY)
  const [editing, setEditing] = useState<number | null>(null)
  const [page, setPage] = useState(1)
  const [more, setMore] = useState(false)
  const [error, setError] = useState('')
  useSEO({ noindex: true, title: 'ژورنال معاملاتی' })

  const load = () => Promise.all([
    apiClient.get(`/tools/trades/?page=${page}`).then((r) => { setTrades(r.data.results); setMore(!!r.data.next) }),
    apiClient.get<Summary>('/tools/trades/summary/').then((r) => setSummary(r.data)),
  ]).catch(() => setError('دریافت اطلاعات ناموفق بود.'))
  useEffect(() => { if (user) load() }, [user, page])

  if (!user) return <LoginGate feature="journal" />

  const save = () => {
    const body = { ...form, exit: form.exit || null }
    const request = editing ? apiClient.patch(`/tools/trades/${editing}/`, body) : apiClient.post('/tools/trades/', body)
    request.then(() => { setForm(EMPTY); setEditing(null); setError(''); return load() })
      .catch((e) => setError(e.response?.data?.detail ?? 'ثبت ناموفق بود. فیلدها را بررسی کنید.'))
  }
  const download = () => apiClient.get('/tools/trades/export/', { responseType: 'blob' }).then((r) => {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(r.data)
    link.download = 'journal.csv'
    link.click()
    URL.revokeObjectURL(link.href)
  })
  const s = summary?.stats

  return (
    <div className="container">
      <PageHero icon="journal" title="ژورنال معاملاتی" text="معاملاتت را ثبت و تحلیل کن" />
      {summary && !summary.premium && (
        <p>{summary.used} از {summary.limit} ثبت رایگان این هفته. پلن ویژه (ماهی ۲۴۹٬۰۰۰ تومان): ثبت نامحدود و آمار عملکرد.</p>
      )}
      {summary && <PayButton kind="journal" label={summary.premium ? 'تمدید ۳۰ روزه' : 'خرید پلن ویژه'} />}
      {s && (
        <div className="card price-page__value-box">
          <p>معاملات بسته: {s.closed}، موفق: {s.wins}، ناموفق: {s.losses}، درصد موفقیت: {s.win_rate}%</p>
          <p>میانگین سود: <span dir="ltr">{s.avg_win}</span>، میانگین ضرر: <span dir="ltr">{s.avg_loss}</span>، جمع کل: <span dir="ltr">{s.total}</span></p>
        </div>
      )}
      {summary && !summary.premium && (
        <div className="track"><i className="bar" style={{ width: `${Math.min(100, (summary.used / summary.limit) * 100)}%` }} /></div>
      )}
      <Equity values={trades.filter((t) => t.pnl !== null).map((t) => t.pnl!).reverse()} />
      <div className="market-grid">
        {FIELDS.map(([key, label, type]) => (
          <label className="market-field" key={key}>{label}
            <input className="market-select" type={type} step="any" value={form[key]}
              maxLength={key === 'symbol' ? 20 : 500} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </label>
        ))}
        <label className="market-field">جهت
          <select className="market-select" value={form.side} onChange={(e) => setForm({ ...form, side: e.target.value })}>
            <option value="long">خرید</option><option value="short">فروش</option>
          </select>
        </label>
      </div>
      <button className="market-btn" onClick={save}>{editing ? 'ذخیره تغییرات' : 'ثبت معامله'}</button>{' '}
      <button className="market-btn" onClick={download}>خروجی CSV</button>
      <p className="text-muted">مثال: برای خرید نیم بیت‌کوین عدد 0.5 را بنویس. سود = (خروج − ورود) × تعداد. اهرم جداگانه ضرب نمی‌شود.</p>
      {error && <p>{error}</p>}
      <div style={{ overflowX: 'auto' }}>
        <table className="market-table card">
          <tbody>
            {trades.map((t) => (
              <tr key={t.id}>
                <td>{t.date}</td><td>{t.symbol}</td><td>{t.side === 'long' ? 'خرید' : 'فروش'}</td>
                <td dir="ltr">{Number(t.entry)} → {t.exit ? Number(t.exit) : '…'}</td>
                <td dir="ltr">{t.pnl === null ? '' : t.pnl.toFixed(2)}</td><td>{t.note}</td>
                <td>
                  <button className="market-btn" onClick={() => { setEditing(t.id); setForm({ ...t, exit: t.exit ?? '' }) }}>ویرایش</button>
                  <button className="market-btn" onClick={() => window.confirm('حذف شود؟') && apiClient.delete(`/tools/trades/${t.id}/`).then(load)}>حذف</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {page > 1 && <button className="market-btn" onClick={() => setPage(page - 1)}>قبلی</button>}
      {more && <button className="market-btn" onClick={() => setPage(page + 1)}>بعدی</button>}
    </div>
  )
}
