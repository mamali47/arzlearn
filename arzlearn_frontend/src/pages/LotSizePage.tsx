import { useState } from 'react'
import NumberField from '../components/NumberField'
import { useSEO } from '../hooks/useSEO'

export default function LotSizePage() {
  const [balance, setBalance] = useState('1000')
  const [risk, setRisk] = useState('1')
  const [entry, setEntry] = useState('')
  const [stop, setStop] = useState('')
  const [contract, setContract] = useState('1')
  useSEO({ title: 'ماشین حساب لات سایز' })

  const loss = (Number(balance) * Number(risk)) / 100
  const distance = Math.abs(Number(entry) - Number(stop))
  const units = Number(entry) > 0 && Number(stop) > 0 && distance > 0 && loss > 0 ? loss / distance : null
  const fmt = (v: number) => v.toLocaleString('en-US', { maximumSignificantDigits: 6 })

  return (
    <div className="container">
      <h1>ماشین حساب لات سایز</h1>
      <div className="market-grid">
        <NumberField label="موجودی حساب (دلار)" value={balance} onChange={setBalance} />
        <NumberField label="درصد ریسک" value={risk} onChange={setRisk} />
        <NumberField label="قیمت ورود" value={entry} onChange={setEntry} />
        <NumberField label="حد ضرر" value={stop} onChange={setStop} />
        <label className="market-field">
          نوع بازار
          <select className="market-select" value={contract} onChange={(e) => setContract(e.target.value)}>
            <option value="1">ارز دیجیتال (هر لات = ۱ واحد)</option>
            <option value="100000">فارکس، جفت‌ارز با مظنه دلار (۱۰۰٬۰۰۰)</option>
            <option value="100">انس طلا XAUUSD (۱۰۰)</option>
          </select>
        </label>
      </div>
      {units === null ? (
        <p>قیمت ورود و حد ضرر را وارد کنید.</p>
      ) : (
        <div className="card price-page__value-box">
          <p>مبلغ در ریسک: <span dir="ltr">${fmt(loss)}</span></p>
          <p>حجم معامله: <span dir="ltr">{fmt(units)}</span> واحد</p>
          <p>لات سایز: <strong dir="ltr">{fmt(units / Number(contract))}</strong></p>
        </div>
      )}
      <p className="text-muted">بدون احتساب کارمزد و اسپرد. اندازه قرارداد را با بروکر خود بررسی کنید.</p>
    </div>
  )
}
