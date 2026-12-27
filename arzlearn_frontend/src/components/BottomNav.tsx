import { NavLink } from 'react-router-dom'

const ITEMS = [['/', '🏠', 'خانه'], ['/prices', '💰', 'قیمت‌ها'], ['/market', '📊', 'بازار'], ['/watchlist', '⭐', 'واچ‌لیست'], ['/profile', '👤', 'پروفایل']]

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="دسترسی سریع">
      {ITEMS.map(([to, icon, label]) => (
        <NavLink key={to} to={to} end={to === '/'}><span aria-hidden="true">{icon}</span>{label}</NavLink>
      ))}
    </nav>
  )
}
