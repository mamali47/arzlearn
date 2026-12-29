import { useSEO } from '../hooks/useSEO'
import { Link, useSearchParams } from 'react-router-dom'

export default function PaymentResultPage() {
  const [params] = useSearchParams()
  useSEO({ noindex: true, title: 'نتیجه پرداخت' })
  const status = params.get('status')
  return (
    <div className="container">
      <h1>{status === 'ok' ? 'پرداخت موفق ✓' : status === 'pending' ? 'در حال بررسی پرداخت' : 'پرداخت ناموفق'}</h1>
      {status === 'ok' && <p>کد پیگیری: <span dir="ltr">{params.get('ref')}</span></p>}
      {status === 'pending' && <p>تأیید درگاه انجام نشد. چند دقیقه بعد این صفحه را از تاریخچه مرورگر دوباره باز کنید یا با پشتیبانی تماس بگیرید.</p>}
      <p><Link to="/profile">پروفایل من</Link>، <Link to="/books">کتاب‌ها</Link>، <Link to="/journal">ژورنال</Link></p>
    </div>
  )
}
