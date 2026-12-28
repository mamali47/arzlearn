import { Link } from 'react-router-dom'
import { usePrices } from '../hooks/usePrices'
import { useAutoScroll } from '../hooks/useAutoScroll'
import { useAuth } from '../context/AuthContext'
import Icon, { type IconName } from './Icon'
import { usd } from '../utils/money'

const TILES: [string, IconName, string][] = [['/market', 'market', 'داشبورد بازار'], ['/portfolio', 'portfolio', 'پورتفولیو'], ['/journal', 'journal', 'ژورنال'], ['/alerts', 'bell', 'هشدار قیمت'], ['/whales', 'whale', 'ردیاب نهنگ'], ['/quizzes', 'quiz', 'آزمون']]

export default function Hero() {
  const { prices } = usePrices()
  const { user } = useAuth()
  const top = prices.slice(0, 12)
  const ticker = useAutoScroll(40, top.length)
  return (
    <section className="hero">
      <div className="hero__box">
        <h1>ارزلرن؛ اخبار، تحلیل و قیمت لحظه‌ای <em>ارزهای دیجیتال</em></h1>
        <p>بازار را دنبال کن، معاملاتت را ثبت کن و با یادگیری امتیاز بگیر.</p>
        <div className="hero__actions">
          <Link to="/prices" className="hero__cta">مشاهده قیمت‌ها</Link>
          {user
            ? <Link to="/profile" className="hero__ghost">ماموریت‌ها و امتیازها</Link>
            : <Link to="/register" className="hero__ghost">ثبت‌نام</Link>}
        </div>
      </div>
      <div className="hero__ticker" ref={ticker} dir="ltr">
        {[...top, ...top].map((p, i) => (
          <Link key={`${p.slug}-${i}`} to={`/price/${p.slug}`} dir="rtl"
            aria-hidden={i >= top.length} tabIndex={i >= top.length ? -1 : 0}>
            <img src={p.image_url} alt="" width="24" height="24" />
            <b>{p.symbol}</b>
            <span dir="ltr">{usd(p.price_value)}</span>
            <span dir="ltr" className={p.is_positive_change ? 'up' : 'down'}>{p.change_percent}%</span>
          </Link>
        ))}
      </div>
      <div className="hero__tiles">
        {TILES.map(([to, icon, label]) => <Link key={to} to={to}><span className="icon-badge"><Icon name={icon} size={30} /></span>{label}</Link>)}
      </div>
    </section>
  )
}
