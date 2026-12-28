import PageHero from '../components/PageHero'
import { useState } from 'react'
import { Donut } from '../components/Gauges'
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
      <PageHero icon="calc" title="ماشین حساب لات سایز" text="حجم معامله را با ریسک حساب کن" />
      <div className="calc">
      <div className="card calc__form">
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
      <div className="card calc__result">
        <p>درصدی از حساب که در ریسک است</p>
        <Donut value={Number(risk)} label="ریسک" color={Number(risk) > 3 ? '#f43f5e' : '#22c55e'} />
        <p>مبلغ در ریسک: <b dir="ltr">${fmt(loss)}</b></p>
        <p>حجم معامله: <b dir="ltr">{units === null ? '—' : fmt(units)}</b> واحد</p>
        <p>لات سایز</p>
        <strong className="calc__big" dir="ltr">{units === null ? '—' : fmt(units / Number(contract))}</strong>
        {units === null && <p className="text-muted">قیمت ورود و حد ضرر را وارد کنید.</p>}
      </div>
      </div>
      <p className="text-muted">بدون احتساب کارمزد و اسپرد. اندازه قرارداد را با بروکر خود بررسی کنید.</p>
    </div>
  )
}
