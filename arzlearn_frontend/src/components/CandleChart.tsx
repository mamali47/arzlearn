import { useEffect, useRef, useState } from 'react'
import { CandlestickSeries, createChart } from 'lightweight-charts'
import apiClient from '../api/client'
import { usd } from '../utils/money'

const RANGES = [['1', '۱ روز'], ['7', '۷ روز'], ['30', '۳۰ روز']]
type Candle = [number, number, number, number, number]

const label = (c: Candle) =>
  `${new Date(c[0]).toLocaleString('fa-IR', { dateStyle: 'medium', timeStyle: 'short' })} | پایانی ${usd(c[4])} | بیشترین ${usd(c[2])} | کمترین ${usd(c[3])}`

export default function CandleChart({ slug }: { slug: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [days, setDays] = useState('7')
  const [info, setInfo] = useState('در حال دریافت نمودار...')

  useEffect(() => {
    const el = box.current
    if (!el) return
    const dark = document.documentElement.dataset.theme === 'dark'
    const chart = createChart(el, {
      autoSize: true,
      layout: { background: { color: 'transparent' }, textColor: dark ? '#c9c7e6' : '#3b3758' },
      grid: { vertLines: { color: 'rgba(139,109,255,.12)' }, horzLines: { color: 'rgba(139,109,255,.12)' } },
      timeScale: { timeVisible: true, secondsVisible: false },
      handleScroll: { vertTouchDrag: false },
    })
    const series = chart.addSeries(CandlestickSeries, {
      upColor: '#22c55e', downColor: '#f43f5e', borderVisible: false, wickUpColor: '#22c55e', wickDownColor: '#f43f5e',
    })
    let alive = true
    setInfo('در حال دریافت نمودار...')
    apiClient.get<Candle[]>(`/prices/${slug}/ohlc/?days=${days}`).then(({ data }) => {
      if (!alive) return
      if (!data.length) return setInfo('داده‌ای برای نمودار نیست.')
      // محور زمان به وقت محلی کاربر
      const local = (ms: number) => Math.floor(ms / 1000) - new Date(ms).getTimezoneOffset() * 60
      const byTime = new Map(data.map((c) => [local(c[0]), c]))
      series.setData([...byTime].map(([time, c]) => ({ time: time as never, open: c[1], high: c[2], low: c[3], close: c[4] })))
      const small = data[data.length - 1][4] < 1
      series.applyOptions({ priceFormat: { type: 'price', precision: small ? 8 : 2, minMove: small ? 1e-8 : 0.01 } })
      chart.timeScale().fitContent()
      const last = label(data[data.length - 1])
      setInfo(last)
      chart.subscribeCrosshairMove((p) => {
        const candle = byTime.get(p.time as unknown as number)
        setInfo(candle ? label(candle) : last)
      })
    }).catch(() => alive && setInfo('نمودار فعلاً در دسترس نیست.'))
    return () => {
      alive = false
      chart.remove()
    }
  }, [slug, days])

  return (
    <div className="card candle">
      <div className="candle__head">
        <h2>نمودار کندلی</h2>
        <div>
          {RANGES.map(([value, text]) => (
            <button key={value} type="button" className="market-btn" aria-pressed={days === value} onClick={() => setDays(value)}>{text}</button>
          ))}
        </div>
      </div>
      <p className="text-muted">{info}</p>
      <div ref={box} className="candle__box" dir="ltr" />
    </div>
  )
}
