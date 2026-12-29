import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { termByKey } from '../lib/terms'
import { sqlDocs } from '../content/sqlDocs'
import { useTutor } from './Tutor'

interface Tip {
  kind: 'term' | 'sql'
  key: string
  x: number
  y: number
  above: boolean
}

const WIDTH = 340

export function Tips() {
  const [tip, setTip] = useState<Tip | null>(null)
  const showTimer = useRef<number>(0)
  const hideTimer = useRef<number>(0)
  const { ask } = useTutor()

  useEffect(() => {
    const place = (el: HTMLElement): Tip | null => {
      const term = el.dataset.tipTerm
      const sql = el.dataset.tipSql
      if (!term && !sql) return null
      const r = el.getBoundingClientRect()
      const above = r.bottom + 260 > window.innerHeight && r.top > 280
      const x = Math.max(12, Math.min(r.left + r.width / 2 - WIDTH / 2, window.innerWidth - WIDTH - 12))
      return { kind: term ? 'term' : 'sql', key: (term ?? sql)!, x, y: above ? r.top - 8 : r.bottom + 8, above }
    }
    const target = (e: Event) => (e.target as HTMLElement).closest?.('[data-tip-term],[data-tip-sql]') as HTMLElement | null
    const over = (e: Event) => {
      const el = target(e)
      if (el) {
        clearTimeout(hideTimer.current)
        clearTimeout(showTimer.current)
        const now = e.type === 'focusin' || (e as PointerEvent).pointerType === 'touch'
        showTimer.current = window.setTimeout(() => setTip(place(el)), now ? 0 : 160)
      } else if ((e.target as HTMLElement).closest?.('.tip-card')) {
        clearTimeout(hideTimer.current)
      } else {
        clearTimeout(showTimer.current)
        hideTimer.current = window.setTimeout(() => setTip(null), 180)
      }
    }
    const hide = () => setTip(null)
    const key = (e: KeyboardEvent) => e.key === 'Escape' && hide()
    document.addEventListener('pointerover', over)
    document.addEventListener('focusin', over)
    document.addEventListener('keydown', key)
    window.addEventListener('scroll', hide, true)
    return () => {
      document.removeEventListener('pointerover', over)
      document.removeEventListener('focusin', over)
      document.removeEventListener('keydown', key)
      window.removeEventListener('scroll', hide, true)
    }
  }, [])

  if (!tip) return null
  const style = { left: tip.x, top: tip.y, width: WIDTH, transform: tip.above ? 'translateY(-100%)' : undefined }

  if (tip.kind === 'sql') {
    const s = sqlDocs[tip.key]
    if (!s) return null
    return (
      <div className="tip-card sql" style={style} role="tooltip">
        <div className="tip-head">
          <span className="tip-badge sql">SQL</span>
          <code className="tip-title">{s.title}</code>
        </div>
        <p className="tip-en">{s.en}</p>
        <div className="tip-tr"><span className="tip-flag">TR</span><p>{s.tr}</p></div>
        {s.example && <pre className="tip-example">{s.example}</pre>}
      </div>
    )
  }

  const g = termByKey[tip.key]
  if (!g) return null
  return (
    <div className="tip-card" style={style} role="tooltip">
      <div className="tip-head">
        <span className="tip-badge">{g.area}</span>
        <strong className="tip-title">{g.term}</strong>
      </div>
      <p className="tip-en">{g.definition}</p>
      <div className="tip-tr"><span className="tip-flag">TR</span><p>{g.tr}</p></div>
      <div className="tip-actions">
        <Link to={`/glossary?q=${encodeURIComponent(g.term)}`} onClick={() => setTip(null)}>Open in glossary</Link>
        <button className="link-btn" onClick={() => { setTip(null); ask(`${g.term}: ${g.definition}`) }}>Ask Claude</button>
      </div>
    </div>
  )
}

const paths: Record<string, string> = {
  summary: 'M5 6h14M5 12h14M5 18h9',
  analogy: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z',
  key: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z',
  warning: 'M12 4l9 16H3zM12 10v4M12 17.5v.01',
  interview: 'M4 5h16v11H9l-5 4z',
  tip: 'M12 3v3M5.6 5.6l2.1 2.1M3 12h3M18 12h3M16.3 7.7l2.1-2.1M9 18h6M10 21h4M8.5 14a4 4 0 1 1 7 0',
  note: 'M5 4h10l4 4v12H5zM14 4v5h5',
}

export function CalloutIcon({ kind }: { kind?: string }) {
  return (
    <svg className="callout-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={paths[kind ?? 'note'] ?? paths.note} />
    </svg>
  )
}
