import { Link } from 'react-router-dom'
import { usePrices } from '../hooks/usePrices'
import { usd } from '../utils/money'

const TILES = [['/market', '📊', 'داشبورد بازار'], ['/portfolio', '💼', 'پورتفولیو'], ['/journal', '📓', 'ژورنال'], ['/alerts', '🔔', 'هشدار قیمت'], ['/whales', '🐋', 'ردیاب نهنگ'], ['/quizzes', '🎓', 'آزمون']]

export default function Hero() {
  const { prices } = usePrices()
  return (
    <section className="hero">
      <div className="hero__box">
        <h1>ارزلرن؛ اخبار، تحلیل و قیمت لحظه‌ای <em>ارزهای دیجیتال</em></h1>
        <p>بازار را دنبال کن، معاملاتت را ثبت کن و با یادگیری امتیاز بگیر.</p>
        <div className="hero__actions">
          <Link to="/prices" className="hero__cta">مشاهده قیمت‌ها</Link>
          <Link to="/register" className="hero__ghost">شروع رایگان</Link>
        </div>
      </div>
      <div className="hero__ticker">
        {prices.slice(0, 12).map((p) => (
          <Link key={p.slug} to={`/price/${p.slug}`}>
            <img src={p.image_url} alt="" width="24" height="24" />
            <b>{p.symbol}</b>
            <span dir="ltr">{usd(p.price_value)}</span>
            <span dir="ltr" className={p.is_positive_change ? 'up' : 'down'}>{p.change_percent}%</span>
          </Link>
        ))}
      </div>
      <div className="hero__tiles">
        {TILES.map(([to, icon, label]) => <Link key={to} to={to}><span aria-hidden="true">{icon}</span>{label}</Link>)}
      </div>
    </section>
  )
}
