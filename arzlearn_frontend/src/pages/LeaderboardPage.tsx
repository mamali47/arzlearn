import PageHero from '../components/PageHero'
import { useEffect, useState } from 'react'
import apiClient from '../api/client'
import { useSEO } from '../hooks/useSEO'

export default function LeaderboardPage() {
  const [rows, setRows] = useState<{ name: string; xp: number }[]>([])
  useSEO({ title: 'لیدربورد ماهانه' })
  useEffect(() => {
    apiClient.get('/rewards/leaderboard/').then((r) => setRows(r.data)).catch(() => {})
  }, [])

  return (
    <div className="container">
      <PageHero icon="trophy" title="لیدربورد این ماه" text="فعال‌ترین کاربران این ماه" />
      {rows.length === 0 && <p>هنوز امتیازی ثبت نشده است.</p>}
      {/* سکو: دوم، اول، سوم */}
      <div className="podium">
        {[1, 0, 2].filter((i) => rows[i]).map((i) => (
          <div key={i} style={{ height: [190, 150, 125][i] }}>
            <span className="letter">{i + 1}</span>
            <b>{rows[i].name}</b>
            <span dir="ltr">{rows[i].xp} XP</span>
          </div>
        ))}
      </div>
      <table className="market-table card">
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}><td>{i + 1}</td><td>{row.name}</td><td dir="ltr">{row.xp} XP<i className="bar" style={{ width: `${(row.xp / rows[0].xp) * 100}%` }} /></td></tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
