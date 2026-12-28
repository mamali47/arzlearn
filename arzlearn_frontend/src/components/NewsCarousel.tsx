import { useAutoScroll } from '../hooks/useAutoScroll'
import Link from './SiteLink'
import ArticleCard from './ArticleCard'
import type { ArticleListItem } from '../api/types'
import './NewsCarousel.css'

interface Props {
  items: ArticleListItem[]
  viewAllHref?: string
}

export default function NewsCarousel({ items, viewAllHref }: Props) {
  const track = useAutoScroll(30, items.length)

  /** step = 1 یعنی خبر قبلی (به راست) و -1 یعنی خبر بعدی (به چپ) */
  function move(step: number) {
    const el = track.current
    if (!el || !el.children[items.length]) return
    const first = el.children[0] as HTMLElement
    const width = Math.abs((el.children[1] as HTMLElement).offsetLeft - first.offsetLeft)
    const loop = Math.abs((el.children[items.length] as HTMLElement).offsetLeft - first.offsetLeft)
    track.pause(4000)
    // در ابتدای مسیر، بی‌صدا به نسخه‌ی تکراری بپر تا بشود عقب رفت
    if (step > 0 && Math.abs(el.scrollLeft) < width) el.scrollLeft -= loop
    else if (step < 0 && Math.abs(el.scrollLeft) >= loop) el.scrollLeft += loop
    el.scrollBy({ left: step * width, behavior: 'smooth' })
  }

  return (
    <section className="news-carousel">
      <div className="news-carousel__header">
        <div className="news-carousel__title-group">
          <h2 className="section-title">آخرین اخبار</h2>
          <div className="news-carousel__arrows">
            {/* آیکون و لیبل این دکمه دست‌نخورده مونده - فقط جهت حرکتش (goTo) عوض شده */}
            <button aria-label="خبر بعدی" onClick={() => move(1)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {/* آیکون و لیبل این دکمه دست‌نخورده مونده - فقط جهت حرکتش (goTo) عوض شده */}
            <button aria-label="خبر قبلی" onClick={() => move(-1)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>

        {viewAllHref && (
          <Link to={viewAllHref} className="news-carousel__viewall">
            مشاهده همه اخبار
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-muted">مقاله‌ای در دسته‌بندی اخبار یافت نشد.</p>
      ) : (
        <div className="news-carousel__track" ref={track} role="group" aria-label="آخرین اخبار">
          {[...items, ...items].map((article, index) => (
            <div key={`${article.id}-${index}`} className="news-carousel__slide" aria-hidden={index >= items.length}>
              <ArticleCard article={article} variant="hero" priority={index === 0} />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
