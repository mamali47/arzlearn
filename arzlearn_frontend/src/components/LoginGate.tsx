import { Link } from 'react-router-dom'
import Icon, { type IconName } from './Icon'

const FEATURES = {
  portfolio: ['پورتفولیوی مجازی', 'همه‌ی دارایی‌هایت در صرافی‌های مختلف، یک‌جا و با قیمت لحظه‌ای.', ['ارزش کل دارایی', 'تفکیک بر اساس صرافی', 'به‌روزرسانی خودکار قیمت']],
  journal: ['ژورنال معاملاتی', 'معاملاتت را ثبت کن و ببین کجا سود می‌کنی و کجا ضرر.', ['۳۰ ثبت رایگان در هفته', 'خروجی CSV', 'آمار عملکرد در پلن ویژه']],
  bell: ['هشدار قیمت', 'قیمت هدف را بگو تا وقتی رسید خبرت کنیم.', ['اطلاع با ایمیل', 'نوتیف مرورگر وقتی سایت باز است', 'تا ۲۰ هشدار']],
  star: ['واچ‌لیست', 'ارزهای مورد علاقه‌ات را یک‌جا دنبال کن.', ['افزودن از صفحه هر ارز', 'قیمت لحظه‌ای', 'دسترسی سریع']],
  user: ['پروفایل و امتیازها', 'با فعالیت در ارزلرن امتیاز بگیر و لول بگیر.', ['XP و لول', 'نشان‌های افتخار', 'لیدربورد ماهانه']],
  quiz: ['آزمون کریپتو', 'دانشت را محک بزن و نتیجه را در پروفایلت ثبت کن.', ['بار اول رایگان', 'امتیاز برای قبولی', 'ثبت نتیجه به انتخاب تو']],
} satisfies Partial<Record<IconName, [string, string, string[]]>>

export default function LoginGate({ feature }: { feature: keyof typeof FEATURES }) {
  const [title, text, items] = FEATURES[feature]
  return (
    <div className="container">
      <section className="gate">
        <div>
          <span className="icon-badge"><Icon name={feature} size={38} /></span>
          <h1>{title}</h1>
          <p>{text}</p>
          <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
          <div className="hero__actions">
            <Link to="/login" className="hero__cta">ورود</Link>
            <Link to="/register" className="hero__ghost">ساخت حساب رایگان</Link>
          </div>
        </div>
        <svg className="gate__art" viewBox="0 0 320 240" aria-hidden="true">
          <rect x="10" y="10" width="300" height="220" rx="24" fill="#8b6dff" opacity=".12" />
          {[60, 90, 75, 120, 105, 150, 135, 180].map((h, i) => (
            <g key={i} stroke={i % 3 === 2 ? '#f87171' : '#22d3ee'}>
              <path d={`M${45 + i * 33} ${195 - h}v${h * 0.6}`} strokeWidth="2" />
              <path d={`M${45 + i * 33} ${207 - h}v${h * 0.35}`} strokeWidth="14" />
            </g>
          ))}
        </svg>
      </section>
    </div>
  )
}
