import PageHero from '../components/PageHero'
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
      <PageHero icon="calc" title="ماشین حساب ریسک به ریوارد" text="قبل از ورود، نسبت سود به ضرر را ببین" />
      <div className="calc">
      <div className="card calc__form">
        <NumberField label="قیمت ورود" value={entry} onChange={setEntry} />
        <NumberField label="حد ضرر" value={stop} onChange={setStop} />
        <NumberField label="حد سود" value={target} onChange={setTarget} />
      </div>
      <div className="card calc__result">
        {/* نمای معامله: ارتفاع ناحیه‌ها متناسب با سود و ریسک است */}
        <div className="ladder" style={{ flexDirection: short ? 'column-reverse' : 'column' }}>
          <div className="ladder__win" style={{ flexGrow: ratio || 2 }}>حد سود <b dir="ltr">{ratio ? t : ''}</b></div>
          <div className="ladder__entry">ورود <b dir="ltr">{ratio ? e : ''}</b></div>
          <div className="ladder__loss" style={{ flexGrow: 1 }}>حد ضرر <b dir="ltr">{ratio ? s : ''}</b></div>
        </div>
        {ratio ? (
          <>
            <p>{long ? 'خرید (Long)' : 'فروش (Short)'}</p>
            <strong className="calc__big" dir="ltr">1 : {ratio.toFixed(2)}</strong>
            <p>حداقل درصد برد برای سر به سر: <span dir="ltr">{(100 / (1 + ratio)).toFixed(1)}%</span></p>
          </>
        ) : (
          <p className="text-muted">{filled ? 'حد ضرر و حد سود باید در دو طرف قیمت ورود باشند.' : 'نمای نمونه؛ هر سه قیمت را وارد کنید.'}</p>
        )}
      </div>
      </div>
    </div>
  )
}
