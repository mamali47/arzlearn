import Icon, { type IconName } from './Icon'

export default function PageHero({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  return (
    <header className="page-hero">
      <span className="icon-badge"><Icon name={icon} size={34} /></span>
      <div>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      <svg viewBox="0 0 200 90" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="4">
        <path d="M0 75 30 55l25 12 35-38 28 20 32-34 20 12 30-22" />
        <path d="M20 90V72M55 90V76M90 90V50M125 90V58M160 90V35" strokeWidth="12" />
      </svg>
    </header>
  )
}
