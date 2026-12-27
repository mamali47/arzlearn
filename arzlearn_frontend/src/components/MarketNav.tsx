import { NavLink } from 'react-router-dom'
import './MarketNav.css'

const LINKS = [['/prices', 'قیمت‌ها'], ['/market', 'داشبورد بازار'], ['/compare', 'مقایسه ارزها'], ['/watchlist', 'واچ‌لیست'],
  ['/lot-size', 'لات سایز'], ['/risk-reward', 'ریسک به ریوارد'], ['/glossary', 'واژه‌نامه'], ['/exchanges', 'مقایسه صرافی‌ها'],
  ['/quizzes', 'آزمون'], ['/leaderboard', 'لیدربورد'], ['/profile', 'پروفایل من'],
  ['/portfolio', 'پورتفولیو'], ['/journal', 'ژورنال'], ['/alerts', 'هشدار قیمت'],
  ['/whales', 'ردیاب نهنگ'], ['/books', 'کتاب‌ها']]

export default function MarketNav() {
  return (
    <nav className="container market-nav">
      {LINKS.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
    </nav>
  )
}
