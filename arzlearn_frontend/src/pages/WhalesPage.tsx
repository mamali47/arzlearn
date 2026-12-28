import PageHero from '../components/PageHero'
import { useEffect, useState } from 'react'
import apiClient from '../api/client'
import { useSEO } from '../hooks/useSEO'
import { usd } from '../utils/money'

interface Transfer { id: number; wallet: string; chain: string; tx: string; asset: string; incoming: boolean; amount: number; usd: number; time: string }

export default function WhalesPage() {
  const [items, setItems] = useState<Transfer[] | null>(null)
  useSEO({ title: 'ردیاب نهنگ‌ها' })
  useEffect(() => {
    apiClient.get<Transfer[]>('/extras/whales/').then((r) => setItems(r.data)).catch(() => setItems([]))
  }, [])

  const total = (incoming: boolean) => `$${new Intl.NumberFormat('en-US', { notation: 'compact' })
    .format((items ?? []).filter((t) => t.incoming === incoming).reduce((sum, t) => sum + t.usd, 0))}`

  return (
    <div className="container">
      <PageHero icon="whale" title="ردیاب نهنگ‌ها" text="جابه‌جایی‌های بزرگ کیف پول‌ها" />
      <p className="text-muted">جابه‌جایی‌های بزرگ کیف پول‌های تحت نظر در ۷ روز اخیر. انتقال لزوماً به معنی خرید یا فروش نیست.</p>
      {items === null ? <p>در حال بارگذاری...</p> : items.length === 0 ? <p>هنوز انتقالی ثبت نشده است.</p> : null}
      {!!items?.length && (
        <div className="market-grid">
          <div className="card stat"><p>مجموع دریافت</p><strong dir="ltr">{total(true)}</strong></div>
          <div className="card stat"><p>مجموع ارسال</p><strong dir="ltr">{total(false)}</strong></div>
        </div>
      )}
      <div style={{ overflowX: 'auto' }}>
        <table className="market-table card">
          <tbody>
            {items?.map((t) => (
              <tr key={t.id}>
                <td>{new Date(t.time).toLocaleString('fa-IR')}</td>
                <td>{t.wallet}</td>
                <td>{t.incoming ? 'دریافت' : 'ارسال'}</td>
                <td dir="ltr">{t.amount.toLocaleString('en-US')} {t.asset}</td>
                <td dir="ltr">{usd(t.usd)}</td>
                <td>
                  <a target="_blank" rel="noreferrer"
                    href={t.chain === 'eth' ? `https://etherscan.io/tx/${t.tx}` : `https://mempool.space/tx/${t.tx}`}>مشاهده</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
