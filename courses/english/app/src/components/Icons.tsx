const PATHS: Record<string, string> = {
  today: 'M4 5h16v15H4zM4 9h16M8 3v4M16 3v4',
  watch: 'M3 6h18v12H3zM10 9.5v5l4.5-2.5z',
  listen: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H4zM17 14h3v6h-3z',
  shadow: 'M4 12c2-4 4-4 6 0s4 4 6 0 3-3 4-1M4 17c2-3 4-3 6 0s4 3 6 0',
  vocab: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
  grammar: 'M5 19 10 5h1l5 14M7 14h7M17 9h3M18.5 7.5v3',
  reading: 'M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v14',
  writing: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  speaking: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
  progress: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  back: 'M15 6l-6 6 6 6',
  sidebar: 'M4 5h16v14H4zM9 5v14',
  search: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM20 20l-4-4',
  sun: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z',
  flame: 'M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 0-6 0-9z',
}

export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={PATHS[name] ?? ''} />
    </svg>
  )
}
