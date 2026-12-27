import { useState } from 'react'
import NumberField from '../components/NumberField'
import { useSEO } from '../hooks/useSEO'

export default function RiskRewardPage() {
  const [entry, setEntry] = useState('')
  const [stop, setStop] = useState('')
  const [target, setTarget] = useState('')
  useSEO({ title: 'ماشین حساب ریسک به ریوارد' })

  const [e, s, t] = [Number(entry), Number(stop), Number(target)]
  const filled = e > 0 && s > 0 && t > 0
  const long = s < e && t > e
  const short = s > e && t < e
  const ratio = long || short ? Math.abs(t - e) / Math.abs(e - s) : 0

  return (
    <div className="container">
      <h1>ماشین حساب ریسک به ریوارد</h1>
      <div className="market-grid">
        <NumberField label="قیمت ورود" value={entry} onChange={setEntry} />
        <NumberField label="حد ضرر" value={stop} onChange={setStop} />
        <NumberField label="حد سود" value={target} onChange={setTarget} />
      </div>
      {!filled ? (
        <p>هر سه قیمت را وارد کنید.</p>
      ) : !ratio ? (
        <p>حد ضرر و حد سود باید در دو طرف قیمت ورود باشند.</p>
      ) : (
        <div className="card price-page__value-box">
          <p>نوع معامله: {long ? 'خرید (Long)' : 'فروش (Short)'}</p>
          <p>ریسک به ریوارد: <strong dir="ltr">1 : {ratio.toFixed(2)}</strong></p>
          <p>حداقل درصد برد برای سر به سر: <span dir="ltr">{(100 / (1 + ratio)).toFixed(1)}%</span></p>
        </div>
      )}
    </div>
  )
}
