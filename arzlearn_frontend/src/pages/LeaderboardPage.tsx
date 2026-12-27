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
      <h1>لیدربورد این ماه</h1>
      {rows.length === 0 && <p>هنوز امتیازی ثبت نشده است.</p>}
      <table className="market-table card">
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}><td>{i + 1}</td><td>{row.name}</td><td dir="ltr">{row.xp} XP</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
