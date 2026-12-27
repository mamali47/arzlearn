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

  return (
    <div className="container">
      <h1>ردیاب نهنگ‌ها</h1>
      <p className="text-muted">جابه‌جایی‌های بزرگ کیف پول‌های تحت نظر در ۷ روز اخیر. انتقال لزوماً به معنی خرید یا فروش نیست.</p>
      {items === null ? <p>در حال بارگذاری...</p> : items.length === 0 ? <p>هنوز انتقالی ثبت نشده است.</p> : null}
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
