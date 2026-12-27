import { useEffect, useState } from 'react'
import { fetchExchanges } from '../api/endpoints'
import type { Exchange } from '../api/types'
import { useSEO } from '../hooks/useSEO'

const yesNo = (v: boolean) => (v ? 'دارد' : 'ندارد')
const ROWS: [string, (x: Exchange) => string][] = [
  ['کارمزد میکر', (x) => x.maker_fee],
  ['کارمزد تیکر', (x) => x.taker_fee],
  ['فیوچرز', (x) => yesNo(x.has_futures)],
  ['حداکثر اهرم', (x) => x.max_leverage || '—'],
  ['احراز هویت اجباری', (x) => (x.requires_kyc ? 'بله' : 'خیر')],
  ['تعداد ارزها', (x) => String(x.coins_count ?? '—')],
  ['امتیاز ارزلرن', (x) => `${x.rating} از ۵`],
]

export default function ExchangesPage() {
  const [items, setItems] = useState<Exchange[]>([])
  const [picked, setPicked] = useState<number[]>([])
  useSEO({ title: 'مقایسه صرافی‌ها' })

  useEffect(() => {
    fetchExchanges().then((data) => {
      setItems(data)
      setPicked(data.slice(0, 2).map((x) => x.id))
    }).catch(() => {})
  }, [])

  const chosen = picked.map((id) => items.find((x) => x.id === id)!)

  return (
    <div className="container">
      <h1>مقایسه صرافی‌ها</h1>
      {items.length < 2 ? (
        <p>برای مقایسه حداقل دو صرافی لازم است.</p>
      ) : (
        <>
          <div className="market-grid">
            {picked.map((value, i) => (
              <select key={i} className="market-select" value={value} aria-label={`صرافی ${i + 1}`}
                onChange={(e) => setPicked(picked.map((old, j) => (j === i ? Number(e.target.value) : old)))}>
                {items.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            ))}
          </div>
          <table className="market-table card">
            <thead>
              <tr><th />{chosen.map((x, i) => <th key={i}>{x.name}</th>)}</tr>
            </thead>
            <tbody>
              {ROWS.map(([label, get]) => (
                <tr key={label}>
                  <th>{label}</th>
                  {chosen.map((x, i) => <td key={i}>{get(x)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  )
}
