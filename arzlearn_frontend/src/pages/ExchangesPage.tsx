import PageHero from '../components/PageHero'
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
      <PageHero icon="exchange" title="مقایسه صرافی‌ها" text="کارمزد و امکانات را کنار هم بگذار" />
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
          <div className="market-grid">
            {chosen.map((x, i) => (
              <div className="card stat" key={i}>
                {x.logo ? <img src={x.logo} alt="" width="72" height="72" /> : <span className="letter">{x.name[0]}</span>}
                <h3>{x.name}</h3>
                <div className="track"><i className="bar" style={{ width: `${Number(x.rating) * 20}%` }} /></div>
                <p>امتیاز {x.rating} از ۵</p>
              </div>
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
