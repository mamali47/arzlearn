import { useSEO } from '../hooks/useSEO'
import { Donut } from '../components/Gauges'
import LoginGate from '../components/LoginGate'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import apiClient from '../api/client'
import PayButton from '../components/PayButton'
import { useAuth } from '../context/AuthContext'

interface Quiz { title: string; allowed: boolean; questions: { id: number; text: string; choices: string[] }[] }
interface Result { attempt: number; score: number; passed: boolean }

export default function QuizPage() {
  const { id } = useParams()
  const { user } = useAuth()
  useSEO({ noindex: true, title: 'آزمون' })
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [result, setResult] = useState<Result | null>(null)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (user) apiClient.get<Quiz>(`/rewards/quizzes/${id}/`).then((r) => setQuiz(r.data)).catch(() => {})
  }, [id, user])

  if (!user) return <LoginGate feature="quiz" />
  if (result)
    return (
      <div className="container">
        <h1>نتیجه آزمون</h1>
        <Donut value={result.score} label="نتیجه" color={result.passed ? '#22c55e' : '#f43f5e'} />
        <p>{result.passed ? 'قبول شدید 🎉' : 'این بار قبول نشدید.'}</p>
        <button className="market-btn" disabled={saved}
          onClick={() => apiClient.post(`/rewards/attempts/${result.attempt}/save/`).then(() => setSaved(true)).catch(() => {})}>
          {saved ? 'در پروفایل ثبت شد' : 'ثبت نتیجه در پروفایل'}
        </button>
      </div>
    )
  if (!quiz) return <p className="container">در حال بارگذاری...</p>
  if (!quiz.allowed)
    return (
      <div className="container">
        <p>قبلاً در این آزمون شرکت کرده‌اید.</p>
        <PayButton kind="retake" id={Number(id)} label="آزمون مجدد (۳۰٬۰۰۰ تومان)" />
      </div>
    )

  const submit = () => {
    setBusy(true)
    apiClient.post<Result>(`/rewards/quizzes/${id}/`, { answers })
      .then((r) => setResult(r.data)).catch(() => {}).finally(() => setBusy(false))
  }
  return (
    <div className="container">
      <h1>{quiz.title}</h1>
      <progress style={{ width: '100%' }} value={Object.keys(answers).length} max={quiz.questions.length || 1} />
      {quiz.questions.map((q) => (
        <fieldset className="card" key={q.id}>
          <legend>{q.text}</legend>
          {q.choices.map((choice, i) => (
            <label key={i} style={{ display: 'block' }}>
              <input type="radio" name={`q${q.id}`} onChange={() => setAnswers({ ...answers, [q.id]: i + 1 })} /> {choice}
            </label>
          ))}
        </fieldset>
      ))}
      <button className="market-btn" onClick={submit}
        disabled={busy || quiz.questions.length === 0 || Object.keys(answers).length < quiz.questions.length}>
        ثبت پاسخ‌ها
      </button>
    </div>
  )
}
