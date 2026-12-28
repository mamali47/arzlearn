import { useEffect, useRef, useState } from 'react'
import { CandlestickSeries, createChart } from 'lightweight-charts'
import apiClient from '../api/client'
import { usd } from '../utils/money'

const RANGES = [['15m', '۱۵ دقیقه'], ['1h', '۱ ساعت'], ['4h', '۴ ساعت'], ['1d', 'روزانه'], ['1w', 'هفتگی']]
type Candle = [number, number, number, number, number]

const label = (c: Candle) =>
  `${new Date(c[0]).toLocaleString('fa-IR', { dateStyle: 'medium', timeStyle: 'short' })} | پایانی ${usd(c[4])} | بیشترین ${usd(c[2])} | کمترین ${usd(c[3])}`

export default function CandleChart({ slug }: { slug: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [interval, setTimeframe] = useState('4h')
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
    let byTime = new Map<number, Candle>()
    let last = ''
    let first = true
    // محور زمان به وقت محلی کاربر
    const local = (ms: number) => Math.floor(ms / 1000) - new Date(ms).getTimezoneOffset() * 60
    const load = () => apiClient.get<Candle[]>(`/prices/${slug}/ohlc/?interval=${interval}`).then(({ data }) => {
      if (!alive) return
      if (!data.length) return setInfo('داده‌ای برای نمودار نیست.')
      byTime = new Map(data.map((c) => [local(c[0]), c]))
      const small = data[data.length - 1][4] < 1
      series.applyOptions({ priceFormat: { type: 'price', precision: small ? 8 : 2, minMove: small ? 1e-8 : 0.01 } })
      series.setData([...byTime].map(([time, c]) => ({ time: time as never, open: c[1], high: c[2], low: c[3], close: c[4] })))
      if (first) chart.timeScale().setVisibleLogicalRange({ from: data.length - (el.clientWidth < 600 ? 60 : 130), to: data.length + 3 })
      first = false
      last = label(data[data.length - 1])
      setInfo(last)
    }).catch(() => alive && first && setInfo('برای این ارز یا این لحظه نمودار در دسترس نیست.'))
    chart.subscribeCrosshairMove((p) => {
      const candle = byTime.get(p.time as unknown as number)
      if (candle || last) setInfo(candle ? label(candle) : last)
    })
    load()
    const timer = window.setInterval(load, 60000)
    return () => {
      alive = false
      window.clearInterval(timer)
      chart.remove()
    }
  }, [slug, interval])

  return (
    <div className="card candle">
      <div className="candle__head">
        <h2>نمودار کندلی <small className="text-muted">تایم‌فریم</small></h2>
        <div>
          {RANGES.map(([value, text]) => (
            <button key={value} type="button" className="market-btn" aria-pressed={interval === value} onClick={() => setTimeframe(value)}>{text}</button>
          ))}
        </div>
      </div>
      <p className="text-muted">{info}</p>
      <div ref={box} className="candle__box" dir="ltr" />
    </div>
  )
}
