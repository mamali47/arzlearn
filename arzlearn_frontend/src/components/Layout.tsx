import { Outlet } from 'react-router-dom'
import TopBannerSlot from './TopBannerSlot'
import Header from './Header'
import Footer from './Footer'
import AlertWatcher from './AlertWatcher'
import ActivityPing from './ActivityPing'
import BottomNav from './BottomNav'
import MarketNav from './MarketNav'

export default function Layout() {
  return (
    <>
      {/*
        لینک «پرش به محتوا»: فقط وقتی با Tab روی آن بروی دیده می‌شود.
        هم برای کاربران کیبورد/اسکرین‌ریدر لازم است، هم Lighthouse در بخش
        Accessibility امتیازش را حساب می‌کند.
      */}
      <a href="#main-content" className="skip-link">
        رفتن به محتوای اصلی
      </a>
      <TopBannerSlot />
      <Header />
      <MarketNav />
      <ActivityPing />
      <AlertWatcher />
      <main id="main-content">
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
    </>
  )
}
