import { forwardRef } from 'react'
import { Link as RouterLink, type LinkProps, type To } from 'react-router-dom'
import { pagePath } from '../utils/seo'

/**
 * جایگزین <Link> ری‌اکت‌روتر که href را همیشه به شکل نهایی (با اسلش انتهایی)
 * می‌سازد، مثلاً '/article/x/'.
 *
 * چرا؟ وب‌سرور آدرس بدون اسلش را به نسخه‌ی با اسلش ریدایرکت می‌کند. اگر
 * لینک‌های داخلی بدون اسلش باشند، خزنده‌ی گوگل برای هر لینک یک ریدایرکت
 * اضافه می‌بیند و سیگنال‌های canonical با هم نمی‌خوانند.
 */
function withSlash(to: To): To {
  if (typeof to === 'string') {
    return to.startsWith('/') ? pagePath(to) : to
  }
  if (to.pathname && to.pathname.startsWith('/')) {
    return { ...to, pathname: pagePath(to.pathname) }
  }
  return to
}

const SiteLink = forwardRef<HTMLAnchorElement, LinkProps>(function SiteLink({ to, ...rest }, ref) {
  return <RouterLink ref={ref} to={withSlash(to)} {...rest} />
})

export default SiteLink
