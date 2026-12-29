const paths: Record<string, string> = {
  clock: 'M12 7v5l3 2 M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  array: 'M3 8h18v8H3z M8 8v8 M13 8v8 M18 8v8',
  hash: 'M5 9h14 M5 15h14 M10 4 8 20 M16 4l-2 16',
  loop: 'M17 2l3 3-3 3 M20 5H9a5 5 0 0 0 0 10h1 M7 22l-3-3 3-3 M4 19h11a5 5 0 0 0 0-10h-1',
  pointers: 'M3 14h18 M6 14v-4 M18 14v-4 M4 8l2 2 2-2 M16 8l2 2 2-2 M3 18h18',
  window: 'M2 9h20v6H2z M7 6h7v12H7z',
  sum: 'M18 5H6l6 7-6 7h12',
  stack: 'M4 17h16v3H4z M4 12h16v3H4z M4 7h16v3H4z M12 2v3',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M21 21l-5-5',
  sort: 'M4 20V14 M9 20V10 M14 20V6 M19 20V3',
  link: 'M3 12h4 M9 12h6 M17 12h4 M7 9h2v6H7z M15 9h2v6h-2z',
  ranges: 'M3 8h9 M8 13h10 M14 18h7 M3 6v4 M12 6v4 M8 11v4 M18 11v4 M14 16v4 M21 16v4',
  tree: 'M12 3v4 M12 7 6 13 M12 7l6 6 M6 13l-3 5 M6 13l3 5 M18 13v5 M12 5a2 2 0 1 0 0-4',
  bst: 'M12 4a2 2 0 1 0 0 .1 M7 12a2 2 0 1 0 0 .1 M17 12a2 2 0 1 0 0 .1 M11 6 8 10 M13 6l3 4 M5 20h4 M15 20h4 M7 14v4 M17 14v4',
  heap: 'M12 3 4 20h16z M8 13h8',
  trie: 'M12 3v5 M12 8 6 14 M12 8l6 6 M6 14v6 M18 14l-3 6 M18 14l3 6',
  branch: 'M6 3v12 M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M18 6a3 3 0 1 0 0-.1 M18 9a9 9 0 0 1-12 6',
  graph: 'M5 6a2 2 0 1 0 0-.1 M19 6a2 2 0 1 0 0-.1 M12 19a2 2 0 1 0 0-.1 M7 6h10 M6 8l5 9 M18 8l-5 9',
  order: 'M4 6h4v4H4z M10 14h4v4h-4z M16 6h4v4h-4z M8 8h8 M7 10l4 4 M17 10l-4 4',
  merge: 'M6 3v6a6 6 0 0 0 6 6 6 6 0 0 0 6-6V3 M12 15v6',
  route: 'M6 19a2 2 0 1 0 0-.1 M18 5a2 2 0 1 0 0-.1 M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7',
  span: 'M4 18l6-12 4 8 6-10 M4 18h16',
  greedy: 'M12 2l3 7h7l-6 4 2 7-6-4-6 4 2-7-6-4h7z',
  grid: 'M3 3h18v18H3z M3 9h18 M3 15h18 M9 3v18 M15 3v18',
  layers: 'M12 3 2 8l10 5 10-5z M2 13l10 5 10-5 M2 18l10 5 10-5',
  bits: 'M4 6h3v12H4z M10 6v12 M14 6h6v12h-6z',
  calc: 'M5 3h14v18H5z M8 7h8 M8 12h2 M14 12h2 M8 16h2 M14 16h2',
  text: 'M4 6h16 M12 6v13 M8 19h8',
  range: 'M3 20V10 M8 20V4 M13 20v-8 M18 20V7 M2 6h20',
  home: 'M3 11 12 4l9 7 M5 10v10h14V10',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z M9 4v14 M15 6v14',
  list: 'M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01',
  book: 'M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z M20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z',
  timer: 'M10 2h4 M12 14l3-3 M12 22a8 8 0 1 0 0-16 8 8 0 0 0 0 16z',
  refresh: 'M3 12a9 9 0 0 1 15-6.7L21 8 M21 3v5h-5 M21 12a9 9 0 0 1-15 6.7L3 16 M3 21v-5h5',
  star: 'M12 2l3 7h7l-6 4 2 7-6-4-6 4 2-7-6-4h7z',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 1v2 M12 21v2 M4.2 4.2l1.4 1.4 M18.4 18.4l1.4 1.4 M1 12h2 M21 12h2 M4.2 19.8l1.4-1.4 M18.4 5.6l1.4-1.4',
  moon: 'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z',
  lock: 'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  play: 'M7 4v16l13-8z',
  external: 'M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6',
  video: 'M3 6h13v12H3z M16 10l5-3v10l-5-3z',
  article: 'M5 3h10l4 4v14H5z M8 11h8 M8 15h8 M8 7h4',
  interactive: 'M8 3v10l3-2 2 5 2-1-2-5h4z',
  menu: 'M3 6h18 M3 12h18 M3 18h18',
  chart: 'M4 20V4 M4 20h16 M8 16v-5 M12 16V8 M16 16v-3',
}

export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg
      className="ico"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[name] ?? paths.list} />
    </svg>
  )
}
