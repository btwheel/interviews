import { useMemo, useRef, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { units, problems } from '../content'

interface Hit {
  title: string
  sub: string
  to: string
  text: string
}

const index: Hit[] = [
  ...units.map((u) => ({
    title: u.title,
    sub: `Unit · phase ${u.phase}`,
    to: `/units/${u.id}`,
    text: `${u.title} ${u.summary} ${u.signals.join(' ')}`,
  })),
  ...problems.map(({ problem: p, unit }) => ({
    title: p.title,
    sub: `${p.difficulty} · ${p.pattern} · ${unit.title}`,
    to: `/problems/${p.id}`,
    text: `${p.title} ${p.pattern} ${p.source.slug ?? ''}`,
  })),
  ...units.flatMap((u) =>
    u.terms.map((t) => ({
      title: t.term,
      sub: `Term · ${t.tr} · ${u.title}`,
      to: `/glossary?q=${encodeURIComponent(t.term)}`,
      text: `${t.term} ${t.tr} ${t.meaning}`,
    })),
  ),
  ...units.flatMap((u) =>
    u.practice.map((p) => ({
      title: p.title,
      sub: `${p.site} practice · ${u.title}`,
      to: `/units/${u.id}?tab=practice`,
      text: `${p.title} ${p.site}`,
    })),
  ),
]

export function Search() {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const nav = useNavigate()
  const box = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        box.current?.focus()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
  const hits = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return []
    return index
      .map((h) => {
        const t = h.title.toLowerCase()
        const body = h.text.toLowerCase()
        if (!words.every((w) => body.includes(w))) return null
        return {
          h,
          score:
            (t.startsWith(words[0]) ? 3 : 0) +
            (t.includes(q.toLowerCase()) ? 2 : 0) +
            (h.sub.startsWith('Unit') ? 1 : 0),
        }
      })
      .filter((x): x is { h: Hit; score: number } => x !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((x) => x.h)
  }, [q])
  const go = (h: Hit) => {
    nav(h.to)
    setQ('')
    box.current?.blur()
  }
  return (
    <div className="search">
      <input
        ref={box}
        value={q}
        placeholder="Search units, problems, terms  (⌘K)"
        aria-label="Search"
        onChange={(e) => {
          setQ(e.target.value)
          setSel(0)
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setSel((s) => Math.min(s + 1, hits.length - 1))
          }
          if (e.key === 'ArrowUp') {
            e.preventDefault()
            setSel((s) => Math.max(s - 1, 0))
          }
          if (e.key === 'Enter' && hits[sel]) go(hits[sel])
          if (e.key === 'Escape') setQ('')
        }}
      />
      {hits.length > 0 && (
        <div className="search-results">
          {hits.map((h, i) => (
            <a
              key={h.to + h.title}
              className={i === sel ? 'sel' : ''}
              href={`#${h.to}`}
              onClick={(e) => {
                e.preventDefault()
                go(h)
              }}
            >
              {h.title}
              <small>{h.sub}</small>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
