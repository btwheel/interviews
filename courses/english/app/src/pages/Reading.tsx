import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LIBRARY, READING_METHOD, READ_SITES } from '../content/reading'
import { LEVELS } from '../content/syllabus'
import { deleteFile, listFiles, saveFile, type LocalFile } from '../lib/files'
import { uid, useStore, useStudyTimer } from '../lib/store'

const ALLOWED = [
  'www.gutenberg.org',
  'gutenberg.org',
  'readstories-learnenglish.com',
  'breakingnewsenglish.com',
  'standardebooks.org',
]

export default function Reading() {
  useStudyTimer('read')
  const { state } = useStore()
  const nav = useNavigate()
  const [files, setFiles] = useState<LocalFile[]>([])
  const [url, setUrl] = useState('')
  const [paste, setPaste] = useState('')
  const [pasteTitle, setPasteTitle] = useState('')
  const [err, setErr] = useState('')
  useEffect(() => {
    listFiles()
      .then(setFiles)
      .catch(() => setFiles([]))
  }, [])

  const upload = async (f: File) => {
    const kind = f.name.toLowerCase().endsWith('.pdf') ? 'pdf' : 'txt'
    const file: LocalFile = {
      id: 'f' + uid(),
      name: f.name.replace(/\.(pdf|txt)$/i, ''),
      kind,
      data: kind === 'pdf' ? await f.arrayBuffer() : await f.text(),
      added: Date.now(),
    }
    await saveFile(file)
    nav(`/reading/${file.id}`)
  }
  const openUrl = () => {
    setErr('')
    try {
      const u = new URL(url.trim())
      if (!ALLOWED.includes(u.hostname))
        return setErr(
          `Only these sites open inside the reader: ${ALLOWED.join(', ')}. For others, download the PDF and upload it.`,
        )
      nav(`/reading/${encodeURIComponent('u:' + u.href)}`)
    } catch {
      setErr('That is not a full link (it should start with https://).')
    }
  }
  const savePaste = async () => {
    const file: LocalFile = {
      id: 'f' + uid(),
      name: pasteTitle.trim() || paste.trim().slice(0, 40),
      kind: 'txt',
      data: paste,
      added: Date.now(),
    }
    await saveFile(file)
    nav(`/reading/${file.id}`)
  }
  const recent = Object.entries(state.reading)
    .sort((a, b) => b[1].updated - a[1].updated)
    .slice(0, 6)

  return (
    <div>
      <h1>Reading</h1>
      <p className="lead">
        Graded stories, news at your level and thousands of free books. Tap any word: Turkish meaning, definition,
        pronunciation and real clips.
      </p>

      {recent.length > 0 && (
        <section>
          <h2>Continue reading</h2>
          <div className="grid">
            {recent.map(([id, r]) => (
              <Link
                key={id}
                to={`/reading/${encodeURIComponent(id)}`}
                className="card"
                style={{ color: 'inherit', textDecoration: 'none' }}
              >
                <h3>{r.title}</h3>
                <small>
                  Page {r.pos + 1} · {new Date(r.updated).toLocaleDateString('en-GB')}
                </small>
              </Link>
            ))}
          </div>
        </section>
      )}

      <h2>How to read for vocabulary</h2>
      <ul className="sub">
        {READING_METHOD.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>

      <h2>Library</h2>
      <p className="sub">
        Graded PDFs for A1–B1 and free Project Gutenberg books by difficulty. Your level ({state.level}) is marked.
      </p>
      {LEVELS.map((lvl) => (
        <section key={lvl}>
          <h3 className="row" style={{ gap: 8, marginTop: 18 }}>
            {lvl}
            {lvl === state.level && <span className="tag lvl">your level</span>}
          </h3>
          <div className="list">
            {LIBRARY.filter((b) => b.level === lvl).map((b) => (
              <Link key={b.id} to={`/reading/${b.id}`} className="item">
                <span style={{ flex: 1 }}>
                  <b>{b.title}</b>
                  {b.author && <span className="muted"> · {b.author}</span>}
                  {b.note && (
                    <>
                      <br />
                      <small>{b.note}</small>
                    </>
                  )}
                </span>
                <span className="tag">{b.format.toUpperCase()}</span>
                {state.reading[b.id] && <span className="tag good">p. {state.reading[b.id].pos + 1}</span>}
              </Link>
            ))}
          </div>
        </section>
      ))}

      <h2>Bring your own text</h2>
      <div className="grid wide">
        <div className="card stack">
          <h3>Upload a PDF or text file</h3>
          <p className="muted" style={{ margin: 0 }}>
            Any graded reader or article you downloaded. It stays in this browser only.
          </p>
          <input
            type="file"
            accept=".pdf,.txt,application/pdf,text/plain"
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
        </div>
        <div className="card stack">
          <h3>Open a link</h3>
          <p className="muted" style={{ margin: 0 }}>
            A Gutenberg .txt, a Breaking News English or Read Stories PDF link.
          </p>
          <div className="row">
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.gutenberg.org/cache/epub/…/pg….txt"
              style={{ flex: 1 }}
              onKeyDown={(e) => e.key === 'Enter' && openUrl()}
            />
            <button className="primary" onClick={openUrl}>
              Open
            </button>
          </div>
          {err && <small className="error">{err}</small>}
        </div>
        <div className="card stack">
          <h3>Paste any text</h3>
          <input value={pasteTitle} onChange={(e) => setPasteTitle(e.target.value)} placeholder="Title" />
          <textarea
            rows={4}
            value={paste}
            onChange={(e) => setPaste(e.target.value)}
            placeholder="Paste an article, an email, a chapter…"
          />
          <button
            className="primary"
            onClick={savePaste}
            disabled={paste.trim().length < 20}
            style={{ alignSelf: 'start' }}
          >
            Read it
          </button>
        </div>
      </div>
      {files.length > 0 && (
        <>
          <h3 style={{ marginTop: 20 }}>Your files</h3>
          <div className="list">
            {files
              .sort((a, b) => b.added - a.added)
              .map((f) => (
                <div key={f.id} className="row">
                  <Link to={`/reading/${f.id}`} style={{ flex: 1 }}>
                    {f.name}
                  </Link>
                  <span className="tag">{f.kind.toUpperCase()}</span>
                  <button
                    className="ghost small"
                    onClick={async () => {
                      if (confirm(`Delete ${f.name} from this browser?`)) {
                        await deleteFile(f.id)
                        setFiles((x) => x.filter((y) => y.id !== f.id))
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              ))}
          </div>
        </>
      )}

      <h2>More free reading online</h2>
      <div className="grid">
        {READ_SITES.map((s) => (
          <div key={s.url} className="card">
            <span className="tag lvl">{s.level}</span>
            <h3 style={{ marginTop: 6 }}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.name}
              </a>
            </h3>
            <p className="muted" style={{ margin: 0 }}>
              {s.note}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
