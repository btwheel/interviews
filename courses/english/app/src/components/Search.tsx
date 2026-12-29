import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from './Icons'
import { useWordPopup } from './WordPopup'
import { loadWords, type Word } from '../lib/dict'
import { TOPICS } from '../content/grammar'
import { TASKS } from '../content/writing'
import { SCENARIOS } from '../content/speaking'
import { BANKS } from '../content/phrases'
import { VIDEOS } from '../content/shadowing'
import { LIBRARY } from '../content/reading'
import { CHANNELS } from '../content/watch'

interface Doc {
  kind: string
  title: string
  sub: string
  path?: string
  word?: string
  hay: string
}

function buildIndex(): Doc[] {
  const docs: Omit<Doc, 'hay'>[] = [
    ...TOPICS.map((t) => ({
      kind: 'Grammar',
      title: t.title,
      sub: `${t.level} · ${t.group}`,
      path: `/grammar/${t.id}`,
    })),
    ...TASKS.map((t) => ({
      kind: 'Writing',
      title: t.title,
      sub: `${t.level} · ${t.category} · ${t.prompt}`,
      path: `/writing/${t.id}`,
    })),
    ...SCENARIOS.map((s) => ({
      kind: 'Speaking',
      title: s.title,
      sub: `${s.level} · ${s.area} · ${s.setting}`,
      path: `/speaking?s=${s.id}`,
    })),
    ...BANKS.flatMap((b) => [
      { kind: 'Phrases', title: b.title, sub: b.intro, path: `/speaking?bank=${b.id}` },
      ...b.groups.flatMap((g) =>
        g.phrases.map(([en, note]) => ({
          kind: 'Phrase',
          title: en,
          sub: `${b.title} · ${g.title}${note ? ' · ' + note : ''}`,
          path: `/speaking?bank=${b.id}`,
        })),
      ),
    ]),
    ...VIDEOS.map((v) => ({
      kind: 'Shadowing',
      title: v.title,
      sub: `${v.level} · ${v.speaker} · ${v.topic}`,
      path: `/shadowing/${v.yt}`,
    })),
    ...CHANNELS.flatMap((c) =>
      c.videos.map((v) => ({
        kind: 'Video',
        title: v.title,
        sub: `${c.name} · ${c.levels.join(', ')}`,
        path: `/watch/${v.id}`,
      })),
    ),
    ...LIBRARY.map((b) => ({
      kind: 'Book',
      title: b.title,
      sub: `${b.level}${b.author ? ' · ' + b.author : ''}`,
      path: `/reading/${b.id}`,
    })),
  ]
  return docs.map((d) => ({ ...d, hay: `${d.title} ${d.sub}`.toLowerCase() }))
}

function score(d: Doc, q: string, terms: string[]) {
  const t = d.title.toLowerCase()
  if (!terms.every((x) => d.hay.includes(x))) return 0
  return (t === q ? 100 : 0) + (t.startsWith(q) ? 40 : 0) + (t.includes(q) ? 20 : 0) + (d.kind === 'Grammar' ? 3 : 0)
}

export function Search() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [words, setWords] = useState<Word[]>([])
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const popup = useWordPopup()
  const index = useMemo(buildIndex, [])

  useEffect(() => {
    if (open && !words.length) loadWords().then(setWords)
  }, [open, words.length])

  const results = useMemo(() => {
    const query = q.trim().toLowerCase()
    if (query.length < 2) return []
    const terms = query.split(/\s+/)
    const hits = index
      .map((d) => [d, score(d, query, terms)] as const)
      .filter(([, s]) => s > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([d]) => d)
    const wordHits: Doc[] = words
      .filter(
        (w) =>
          w.w.startsWith(query) ||
          (query.length > 2 &&
            w.tr
              .toLowerCase()
              .split(/[;,\s]+/)
              .some((t) => t.startsWith(query))),
      )
      .sort((a, b) => Number(b.w === query) - Number(a.w === query) || a.rank - b.rank)
      .slice(0, 5)
      .map((w) => ({ kind: 'Word', title: w.w, sub: `${w.tr || w.en} · #${w.rank}`, word: w.w, hay: '' }))
    return [...wordHits.slice(0, wordHits[0]?.title === query ? 5 : 3), ...hits].slice(0, 14)
  }, [q, index, words])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        input.current?.focus()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const go = (d: Doc) => {
    setOpen(false)
    setQ('')
    input.current?.blur()
    if (d.word) {
      const r = input.current!.getBoundingClientRect()
      popup({ raw: d.word, sentence: d.word, source: 'search', x: r.left + 120, y: r.bottom + 4 })
    } else if (d.path) navigate(d.path)
  }

  return (
    <div className="search">
      <span className="search-ico">
        <Icon name="search" size={15} />
      </span>
      <input
        ref={input}
        value={q}
        placeholder="Search words, grammar, videos, phrases…"
        onChange={(e) => {
          setQ(e.target.value)
          setOpen(true)
          setActive(0)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') setActive((a) => Math.min(a + 1, results.length - 1))
          if (e.key === 'ArrowUp') setActive((a) => Math.max(a - 1, 0))
          if (e.key === 'Enter' && results[active]) go(results[active])
          if (e.key === 'Escape') input.current?.blur()
        }}
        aria-label="Search the English studio"
      />
      <kbd>⌘K</kbd>
      {open && results.length > 0 && (
        <ul className="search-results" role="listbox">
          {results.map((r, i) => (
            <li
              key={r.kind + r.title + i}
              className={i === active ? 'active' : ''}
              onMouseDown={() => go(r)}
              onMouseEnter={() => setActive(i)}
            >
              <span className="kind">{r.kind}</span>
              <span className="t">{r.title}</span>
              <span className="s">{r.sub}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
