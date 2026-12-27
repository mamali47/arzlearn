import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'

// Code splitting: صفحات کم‌تکرارتر lazy لود می‌شوند تا حجم بسته‌ی اولیه
// (initial bundle) کوچک‌تر بماند و سرعت بارگذاری اول سایت بهتر شود (فاکتور سئو).
const CategoryPage = lazy(() => import('./pages/CategoryPage'))
const ArticlePage = lazy(() => import('./pages/ArticlePage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'))
const VerifyEmailPage = lazy(() => import('./pages/VerifyEmailPage'))
const CheckEmailPage = lazy(() => import('./pages/CheckEmailPage'))
const SearchPage = lazy(() => import('./pages/SearchPage'))
const EconomicCalendarPage = lazy(() => import('./pages/EconomicCalendarPage'))
const PricePage = lazy(() => import('./pages/PricePage'))
const PricesPage = lazy(() => import('./pages/PricesPage'))
const MarketPage = lazy(() => import('./pages/MarketPage'))
const ComparePage = lazy(() => import('./pages/ComparePage'))
const WatchlistPage = lazy(() => import('./pages/WatchlistPage'))
const LotSizePage = lazy(() => import('./pages/LotSizePage'))
const RiskRewardPage = lazy(() => import('./pages/RiskRewardPage'))
const GlossaryPage = lazy(() => import('./pages/GlossaryPage'))
const ExchangesPage = lazy(() => import('./pages/ExchangesPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage'))
const QuizzesPage = lazy(() => import('./pages/QuizzesPage'))
const QuizPage = lazy(() => import('./pages/QuizPage'))
const PortfolioPage = lazy(() => import('./pages/PortfolioPage'))
const JournalPage = lazy(() => import('./pages/JournalPage'))
const AlertsPage = lazy(() => import('./pages/AlertsPage'))
const WhalesPage = lazy(() => import('./pages/WhalesPage'))
const BooksPage = lazy(() => import('./pages/BooksPage'))
const PaymentResultPage = lazy(() => import('./pages/PaymentResultPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

function PageFallback() {
  return <p className="page-loading">در حال بارگذاری...</p>
}

export default function App() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/article/:slug" element={<ArticlePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/check-email" element={<CheckEmailPage />} />
          <Route path="/economic-calendar" element={<EconomicCalendarPage />} />
          <Route path="/market" element={<MarketPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
          <Route path="/lot-size" element={<LotSizePage />} />
          <Route path="/risk-reward" element={<RiskRewardPage />} />
          <Route path="/glossary" element={<GlossaryPage />} />
          <Route path="/exchanges" element={<ExchangesPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/quizzes" element={<QuizzesPage />} />
          <Route path="/quizzes/:id" element={<QuizPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/whales" element={<WhalesPage />} />
          <Route path="/books" element={<BooksPage />} />
          <Route path="/payment-result" element={<PaymentResultPage />} />
          <Route path="/prices" element={<PricesPage />} />
          <Route path="/price/:slug" element={<PricePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
