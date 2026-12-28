import { useAutoScroll } from '../hooks/useAutoScroll'
import ExchangeCard from './ExchangeCard'
import type { Exchange } from '../api/types'
import './ExchangeCarousel.css'

export default function ExchangeCarousel({ items }: { items: Exchange[] }) {
  // اگر صرافی‌ها کم باشند تکرار می‌شوند تا نوار پر شود و حرکت کند
  const set = items.length ? Array.from({ length: Math.ceil(8 / items.length) }, () => items).flat() : []
  const track = useAutoScroll(30, set.length)

  function scrollByPage(direction: 1 | -1) {
    const el = track.current
    if (!el) return
    track.pause(4000)
    el.scrollBy({ left: direction * el.clientWidth * 0.6, behavior: 'smooth' })
  }

  if (items.length === 0) return null

  return (
    <section className="exchange-carousel">
      <div className="exchange-carousel__header">
        <h2 className="section-title">بهترین صرافی‌ها</h2>
        <div className="exchange-carousel__arrows">
          <button aria-label="صرافی‌های بعدی" onClick={() => scrollByPage(1)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button aria-label="صرافی‌های قبلی" onClick={() => scrollByPage(-1)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <div className="exchange-carousel__track" ref={track}>
        {[...set, ...set].map((exchange, i) => (
          <div key={`${exchange.id}-${i}`} className="exchange-carousel__slide" aria-hidden={i >= items.length}>
            <ExchangeCard exchange={exchange} />
          </div>
        ))}
      </div>
    </section>
  )
}
