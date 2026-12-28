const PATHS = {
  market: 'M4 20V11M10 20V4M16 20v-6M22 20H2M18 8l3-4',
  prices: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M14.5 9c-.5-1-1.400-1.500-2.500-1.500-1.500 0-2.500.800-2.500 2 0 2.800 5 1.600 5 4.300 0 1.300-1.100 2.200-2.600 2.200-1.200 0-2.200-.600-2.700-1.600M12 6v1.500M12 16v2',
  compare: 'M7 4 3 8l4 4M3 8h13M17 12l4 4-4 4M21 16H8',
  whale: 'M3 12c0 4 3.500 7 8 7s8-3 9-8l2-3-3 1-2-2v4c-1 1-2 1-3 0C11 7 3 6 3 12zM7 13h.010M8 5c0-2 2-2 2 0 0-2 2-2 2 0',
  exchange: 'M3 9l9-5 9 5zM5 10v8M10 10v8M14 10v8M19 10v8M3 20h18',
  portfolio: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16M12 12v3',
  journal: 'M6 3h13v18H6zM6 7H4M6 12H4M6 17H4M10 8h5M10 12h5M10 16h3',
  bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4',
  star: 'm12 3 2.700 5.600 6.100.900-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100-4.400-4.300 6.100-.900z',
  calc: 'M6 3h12v18H6zM9 7h6M9 12h.010M12 12h.010M15 12h.010M9 16h.010M12 16h.010M15 16h.010',
  quiz: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6',
  glossary: 'M12 6c-2-2-6-2-9-1v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zM12 6v14',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c1-5 4-7 8-7s7 2 8 7',
  trophy: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4 3 5M17 6h3c0 3-1 4-3 5M12 14v4M8 21h8M9 18h6',
  home: 'm3 11 9-8 9 8M5 10v11h5v-6h4v6h5V10',
}

export type IconName = keyof typeof PATHS

/** آیکون‌های اختصاصی ارزلرن: خط‌محور با هاله‌ی رنگی. */
export default function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="16" cy="8" r="7" fill="#22d3ee" opacity=".22" />
      <path d={PATHS[name]} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
