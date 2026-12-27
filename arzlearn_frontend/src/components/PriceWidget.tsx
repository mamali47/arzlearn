import type { ReactNode } from 'react'
import Link from './SiteLink'
import { usePrices } from '../hooks/usePrices'
import { usd } from '../utils/money'
import type { Price } from '../api/types'
import './PriceWidget.css'

export function PriceRow({ price, action }: { price: Price; action?: ReactNode }) {
  return (
    <li className="price-row">
      <Link to={`/price/${price.slug}`} className="price-row__link">
        <span className="price-row__icon">
          <img src={price.image_url} alt={price.name_fa} loading="lazy" />
        </span>
        <div className="price-row__info">
          <span className="price-row__name">{price.name_fa}</span>
          <span className="price-row__unit text-muted">{price.symbol}</span>
        </div>
        <div className="price-row__values">
          <span className="price-row__value" dir="ltr">{usd(price.price_value)}</span>
          <span className={`price-row__change ${price.is_positive_change ? 'up' : 'down'}`}>
            {price.is_positive_change ? '▲' : '▼'} {Math.abs(Number(price.change_percent))}%
          </span>
        </div>
      </Link>
      {action}
    </li>
  )
}

interface PriceWidgetProps {
  layout?: 'vertical' | 'horizontal'
}

export default function PriceWidget({ layout = 'vertical' }: PriceWidgetProps) {
  const { prices, isLoading, isConnected } = usePrices()

  return (
    <div className={`price-widget card price-widget--${layout}`}>
      <div className="price-widget__header">
        <h3 className="section-title">قیمت لحظه‌ای</h3>
        <span className={`price-widget__live ${isConnected ? 'on' : 'off'}`}>
          <span className="dot" />
          {isConnected ? 'زنده' : 'در حال اتصال...'}
        </span>
      </div>

      <Link to="/prices" className="price-widget__all">مشاهده همه ارزها ←</Link>

      {isLoading && prices.length === 0 ? (
        <p className="text-muted" style={{ padding: '12px 4px' }}>
          در حال دریافت قیمت‌ها...
        </p>
      ) : (
        <ul className="price-widget__list">
          {prices
            .filter((p) => p.is_featured)
            .sort((a, b) => a.home_order - b.home_order)
            .map((price) => (
              <PriceRow key={price.slug} price={price} />
            ))}
        </ul>
      )}
    </div>
  )
}
