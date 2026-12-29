import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import Icon, { type IconName } from './Icon'
import { GROUPS } from './MarketNav'

const ITEMS: [string, IconName, string][] = [['/', 'home', 'خانه'], ['/prices/', 'prices', 'قیمت‌ها'], ['/market/', 'market', 'بازار'], ['/watchlist/', 'star', 'واچ‌لیست']]

export default function BottomNav() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    // وقتی منو باز است صفحه‌ی پشت اسکرول نشود
    document.body.style.overflow = 'hidden'
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', esc)
    }
  }, [open])

  return (
    <>
      {open && (
        <div className="sheet" onClick={() => setOpen(false)}>
          <div className="sheet__panel" role="dialog" aria-modal="true" aria-label="همه امکانات" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="sheet__close" onClick={() => setOpen(false)}>بستن ✕</button>
            {GROUPS.map(([icon, label, links]) => (
              <section key={label}>
                <h3><Icon name={icon} size={18} /> {label}</h3>
                <div>
                  {links.map(([to, text]) => <NavLink key={to} to={`${to}/`} onClick={() => setOpen(false)}>{text}</NavLink>)}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
      <nav className="bottom-nav" aria-label="دسترسی سریع">
        {ITEMS.map(([to, icon, label]) => (
          <NavLink key={to} to={to} end={to === '/'}><Icon name={icon} />{label}</NavLink>
        ))}
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="calc" />همه ابزارها</button>
      </nav>
    </>
  )
}
