import Fuse from 'fuse.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from './Icons'
import { buildIndex, type SearchDoc } from '../lib/searchIndex'

export function Search() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const fuse = useMemo(
    () => new Fuse<SearchDoc>(buildIndex(), { keys: [{ name: 'title', weight: 3 }, { name: 'text', weight: 1 }], threshold: 0.32, ignoreLocation: true, minMatchCharLength: 2, includeMatches: false }),
    [],
  )
  const results = q.trim().length > 1 ? fuse.search(q, { limit: 14 }).map((r) => r.item) : []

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

  const go = (d: SearchDoc) => {
    navigate(d.path)
    setOpen(false)
    setQ('')
    input.current?.blur()
  }

  return (
    <div className="search">
      <span className="search-ico" aria-hidden><Icon name="search" size={15} /></span>
      <input
        ref={input}
        value={q}
        placeholder="Search"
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
        aria-label="Search lessons, tech, questions and glossary"
      />
      <kbd>⌘K</kbd>
      {open && results.length > 0 && (
        <ul className="search-results" role="listbox">
          {results.map((r, i) => (
            <li key={r.path + r.title + i} className={i === active ? 'active' : ''} onMouseDown={() => go(r)} onMouseEnter={() => setActive(i)}>
              <span className="tag">{r.kind}</span>
              <span className="search-title">{r.title}</span>
              <span className="muted small search-snippet">{r.snippet}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
