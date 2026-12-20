// Petites icônes en SVG (aucune dépendance externe).
const PATHS = {
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  download: 'M12 4v12M7 11l5 5 5-5M4 20h16',
  compare: 'M4 18l5-6 4 3 7-9M4 12l5 2 4-6 7 4',
  speaker: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11',
  stop: 'M7 7h10v10H7z',
  home: 'M3.5 11L12 3.5l8.5 7.5M5.5 9.5V20h13V9.5M10 20v-5.5h4V20',
  chart: 'M4 4v16h16M8 15l3.5-4.5 3 2.5L20 6.5',
  news: 'M4 5.5h12.5v13a1.5 1.5 0 01-1.5 1.5H6A2 2 0 014 18zM16.5 9H20v9a2 2 0 01-2 2M7.5 9h5.5M7.5 12.5h5.5M7.5 16h3',
  calendar: 'M4 6.5h16V20H4zM4 10.5h16M8.5 3.5v5M15.5 3.5v5M8 14h2M14 14h2M8 17h2',
  list: 'M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  more: 'M5.5 12h.01M12 12h.01M18.5 12h.01',
  sidebar: 'M4 5h16v14H4zM9.5 5v14',
  moon: 'M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z',
  globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3.5 9h17M3.5 15h17M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z',
  external: 'M14 4h6v6M20 4l-9 9M18 14v5H5V6h5',
  upload: 'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4',
  refresh: 'M20 11a8 8 0 10-2.3 5.7M20 5v6h-6',
  markets: 'M3 17l5-5 4 4 8-8M15 8h5v5',
  portfolio: 'M4 7h16v12H4zM9 7V5h6v2',
  alerts: 'M6 16V11a6 6 0 1112 0v5l2 2H4zM10 20h4',
  account: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 20a8 8 0 0116 0',
  pricing: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  back: 'M15 5l-7 7 7 7',
  check: 'M5 13l4 4L19 7',
  bell: 'M6 16V11a6 6 0 1112 0v5l2 2H4zM10 20h4',
  star: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',
  sun: 'M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6L4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 17a5 5 0 100-10 5 5 0 000 10z',
  info: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 11v6M12 7h.01',
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={name === 'more' ? 3 : 1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
