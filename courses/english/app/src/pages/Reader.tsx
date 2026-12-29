import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { LIBRARY } from '../content/reading'
import { fetchRemote, getFile, pdfParagraphs, textParagraphs } from '../lib/files'
import { Tappable } from '../components/WordPopup'
import { speak } from '../lib/speech'
import { useStore, useStudyTimer } from '../lib/store'

const PAGE_CHARS = 3200

function paginate(paras: string[]) {
  const pages: string[][] = []
  let cur: string[] = []
  let n = 0
  for (const p of paras) {
    if (n > 0 && n + p.length > PAGE_CHARS) {
      pages.push(cur)
      cur = []
      n = 0
    }
    cur.push(p)
    n += p.length
  }
  if (cur.length) pages.push(cur)
  return pages
}

export default function Reader() {
  useStudyTimer('read')
  const { id: raw = '' } = useParams()
  const id = decodeURIComponent(raw)
  const { state, update } = useStore()
  const book = LIBRARY.find((b) => b.id === id)
  const [title, setTitle] = useState(book?.title ?? '')
  const [paras, setParas] = useState<string[] | null>(null)
  const [err, setErr] = useState('')
  const [size, setSize] = useState(() => Number(localStorage.getItem('reader-size') ?? 1.2))
  const [reading, setReading] = useState<number | null>(null)

  useEffect(() => {
    setParas(null)
    setErr('')
    const load = async () => {
      if (id.startsWith('f')) {
        const f = await getFile(id)
        if (!f) throw new Error('This file is not in this browser any more.')
        setTitle(f.name)
        return f.kind === 'pdf' ? pdfParagraphs(f.data as ArrayBuffer) : textParagraphs(f.data as string)
      }
      const url = book?.url ?? (id.startsWith('u:') ? id.slice(2) : '')
      if (!url) throw new Error('Unknown text.')
      if (!book) setTitle(decodeURIComponent(url.split('/').pop() ?? url))
      const r = await fetchRemote(url)
      const pdf = url.toLowerCase().endsWith('.pdf') || r.headers.get('content-type')?.includes('pdf')
      if (pdf) return pdfParagraphs(await r.arrayBuffer())
      const text = await r.text()
      if (!book) setTitle(text.match(/^Title: (.+)$/m)?.[1]?.trim() ?? url)
      return textParagraphs(text)
    }
    load()
      .then(setParas)
      .catch((e) => setErr((e as Error).message))
  }, [id, book])

  const pages = useMemo(() => (paras ? paginate(paras) : []), [paras])
  const pos = Math.min(state.reading[id]?.pos ?? 0, Math.max(0, pages.length - 1))
  const go = (p: number) => {
    const next = Math.max(0, Math.min(pages.length - 1, p))
    update((s) => ({ ...s, reading: { ...s.reading, [id]: { pos: next, title: title || id, updated: Date.now() } } }))
    window.scrollTo(0, 0)
    speechSynthesis.cancel()
    setReading(null)
  }
  useEffect(() => {
    if (pages.length && title)
      update((s) => ({
        ...s,
        reading: { ...s.reading, [id]: { pos: s.reading[id]?.pos ?? 0, title, updated: Date.now() } },
      }))
  }, [pages.length, title, id, update])
  useEffect(() => {
    localStorage.setItem('reader-size', String(size))
  }, [size])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea')) return
      if (e.key === 'ArrowRight') go(pos + 1)
      if (e.key === 'ArrowLeft') go(pos - 1)
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })
  useEffect(() => () => speechSynthesis.cancel(), [])

  const readAloud = (i: number, list: string[]) => {
    if (i >= list.length) return setReading(null)
    setReading(i)
    speak(list[i], 0.95, () => readAloud(i + 1, list))
  }

  const page = pages[pos] ?? []
  const nav = (
    <div className="row between">
      <button onClick={() => go(pos - 1)} disabled={pos === 0}>
        ← Previous
      </button>
      <span className="muted">
        Page {pos + 1} of {pages.length}
      </span>
      <button className="primary" onClick={() => go(pos + 1)} disabled={pos >= pages.length - 1}>
        Next →
      </button>
    </div>
  )
  return (
    <div className="stack" style={{ gap: 14 }}>
      <Link to="/reading">← Reading</Link>
      <div className="row between">
        <h1 style={{ margin: 0 }}>{title || 'Loading…'}</h1>
        <div className="row">
          {book && <span className="tag lvl">{book.level}</span>}
          <div className="seg">
            <button onClick={() => setSize((s) => Math.max(0.95, s - 0.1))} aria-label="Smaller text">
              A−
            </button>
            <button onClick={() => setSize((s) => Math.min(1.7, s + 0.1))} aria-label="Larger text">
              A+
            </button>
          </div>
          {reading === null ? (
            <button onClick={() => readAloud(0, page)} disabled={!page.length}>
              ▶ Read aloud
            </button>
          ) : (
            <button
              className="on"
              onClick={() => {
                speechSynthesis.cancel()
                setReading(null)
              }}
            >
              ■ Stop
            </button>
          )}
        </div>
      </div>
      {err && <p className="error">{err}</p>}
      {!paras && !err && <p className="muted">Loading the text…</p>}
      {pages.length > 0 && (
        <>
          {nav}
          {pages.length > 1 && (
            <input
              type="range"
              min={0}
              max={pages.length - 1}
              value={pos}
              onChange={(e) => go(Number(e.target.value))}
              aria-label="Jump to page"
            />
          )}
          <div className="card reader" style={{ fontSize: `${size}rem`, padding: '28px 34px' }}>
            {page.map((p, i) => (
              <p key={`${pos}-${i}`} style={{ background: reading === i ? 'var(--teal-soft)' : undefined }}>
                <Tappable text={p} source={title} />
              </p>
            ))}
          </div>
          {nav}
          <small>Tap a word for its meaning. ← → keys turn pages. Your page is saved.</small>
        </>
      )}
    </div>
  )
}
