import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import './MarketNav.css'

const GROUPS: [string, string, [string, string][]][] = [
  ['📈', 'بازار', [['/prices', 'قیمت لحظه‌ای'], ['/market', 'داشبورد بازار'], ['/compare', 'مقایسه ارزها'], ['/whales', 'ردیاب نهنگ'], ['/exchanges', 'مقایسه صرافی‌ها']]],
  ['🧰', 'ابزارها', [['/portfolio', 'پورتفولیو'], ['/journal', 'ژورنال معاملاتی'], ['/alerts', 'هشدار قیمت'], ['/watchlist', 'واچ‌لیست'], ['/lot-size', 'لات سایز'], ['/risk-reward', 'ریسک به ریوارد']]],
  ['🎓', 'یادگیری', [['/quizzes', 'آزمون‌ها'], ['/glossary', 'واژه‌نامه'], ['/books', 'کتاب‌ها']]],
  ['🏆', 'حساب من', [['/profile', 'پروفایل'], ['/leaderboard', 'لیدربورد']]],
]

export default function MarketNav() {
  const [open, setOpen] = useState(-1)
  const { pathname } = useLocation()
  useEffect(() => setOpen(-1), [pathname])

  return (
    <nav className="container market-nav" aria-label="امکانات ارزلرن"
      onKeyDown={(e) => e.key === 'Escape' && setOpen(-1)}>
      <div className="market-nav__groups">
        {GROUPS.map(([icon, label], i) => (
          <button key={label} type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
            <span aria-hidden="true">{icon}</span> {label}
          </button>
        ))}
      </div>
      {open >= 0 && (
        <div className="market-nav__panel">
          {GROUPS[open][2].map(([to, label]) => <NavLink key={to} to={to} onClick={() => setOpen(-1)}>{label}</NavLink>)}
        </div>
      )}
    </nav>
  )
}
