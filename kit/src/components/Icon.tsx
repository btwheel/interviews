const paths: Record<string, string> = {
  app: 'M4 5h16v14H4zM4 9h16',
  browser: 'M4 5h16v14H4zM4 9h16M7 7h.01M10 7h.01',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20a7.5 7.5 0 0 1 15 0',
  server: 'M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01',
  db: 'M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3ZM5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3',
  queue: 'M4 7h4v10H4zM10 7h4v10h-4zM16 7h4v10h-4z',
  cache: 'M13 3 5 13h6l-1 8 9-11h-6z',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  alert: 'M12 4 2.8 20h18.4zM12 10v4.5M12 17.2v.01',
  chart: 'M4 20h16M7 16v-5M12 16V6M17 16v-8',
  code: 'm9 7-5 5 5 5M15 7l5 5-5 5',
  doc: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  ai: 'M12 3v4M12 17v4M3 12h4M17 12h4M12 8.5l1.2 2.3 2.3 1.2-2.3 1.2L12 15.5l-1.2-2.3L8.5 12l2.3-1.2z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.5 2',
  branch: 'M7 4v16M7 14c6 0 10-1 10-6M17 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  mic: 'M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3ZM6 11a6 6 0 0 0 12 0M12 17v4',
  book: 'M8 4h11v13H8a3 3 0 0 0-3 3V7a3 3 0 0 1 3-3ZM5 20h14',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  comment: 'M4 5h16v11H11l-5 4v-4H4z',
  plus: 'M12 5v14M5 12h14',
  menu: 'M4 7h16M4 12h16M4 17h16',
  back: 'M15 5l-7 7 7 7',
  next: 'm9 5 7 7-7 7',
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4',
  layers: 'm12 4 9 5-9 5-9-5zM3 14l9 5 9-5',
  up: 'M12 19V5M6 11l6-6 6 6',
  stop: 'M7 7h10v10H7z',
  play: 'M8 5v14l11-7z',
  x: 'M6 6l12 12M18 6 6 18',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l5 5',
}
export const Icon = ({ name, size = 20 }: { name: string; size?: number }) => (
  <svg className="ico" width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <path d={paths[name] ?? paths.app} />
  </svg>
)
