import { NavLink } from 'react-router-dom'
import Icon, { type IconName } from './Icon'

const ITEMS: [string, IconName, string][] = [['/', 'home', 'خانه'], ['/prices', 'prices', 'قیمت‌ها'], ['/market', 'market', 'بازار'], ['/watchlist', 'star', 'واچ‌لیست'], ['/profile', 'user', 'پروفایل']]

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="دسترسی سریع">
      {ITEMS.map(([to, icon, label]) => (
        <NavLink key={to} to={to} end={to === '/'}><Icon name={icon} />{label}</NavLink>
      ))}
    </nav>
  )
}
