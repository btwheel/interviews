import { Link } from 'react-router-dom'
import { useProgress, emptyState, type ProgressState } from '../store/progress'
import { nodeById } from '../content/roadmap'

function labelFor(key: string) {
  const [kind, id] = key.split(':')
  if (kind === 'lesson') return { label: nodeById[id]?.title ?? id, path: `/lessons/${id}` }
  if (kind === 'lab') return { label: `Lab: ${id}`, path: `/labs/${id}` }
  if (kind === 'challenge') return { label: `Challenge: ${id}`, path: `/challenges/${id}` }
  if (kind === 'ticket') return { label: `Ticket: ${id}`, path: `/simulator/${id}` }
  return { label: key, path: '' }
}

export function NotesPage() {
  const { state, update, replace } = useProgress()
  const notes = Object.entries(state.notes).filter(([, v]) => v.trim().length > 0)

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `data-platform-progress-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const importJson = async (file: File) => {
    try {
      const data = JSON.parse(await file.text()) as Partial<ProgressState>
      if (data.version !== 1) throw new Error('This file is not a version 1 progress export.')
      replace({ ...emptyState(), ...data })
    } catch (e) {
      alert(`Import failed: ${(e as Error).message}`)
    }
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Notes and bookmarks</h1>
          <p className="muted">Everything is stored in this browser's localStorage. Export a backup before clearing browser data.</p>
        </div>
      </header>
      <section className="card">
        <h2>Bookmarks</h2>
        {state.bookmarks.length === 0 ? <p className="muted">No bookmarks. Use ☆ Bookmark on a lesson, lab or challenge.</p> : (
          <ul className="list">
            {state.bookmarks.map((b) => (
              <li key={b.path} className="row between">
                <Link to={b.path}>{b.label}</Link>
                <button className="ghost small" onClick={() => update((s) => ({ ...s, bookmarks: s.bookmarks.filter((x) => x.path !== b.path) }))}>Remove</button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="card">
        <h2>Notes</h2>
        {notes.length === 0 ? <p className="muted">No notes yet. Each lesson, lab, challenge and ticket has a notes box.</p> : notes.map(([key, text]) => {
          const { label, path } = labelFor(key)
          return (
            <div key={key} className="note">
              <div className="row between">{path ? <Link to={path}><strong>{label}</strong></Link> : <strong>{label}</strong>}</div>
              <textarea rows={4} value={text} onChange={(e) => update((s) => ({ ...s, notes: { ...s.notes, [key]: e.target.value } }))} />
            </div>
          )
        })}
      </section>
      <section className="card">
        <h2>Backup</h2>
        <div className="row gap">
          <button onClick={exportJson}>Export progress (JSON)</button>
          <label className="button ghost">
            Import progress
            <input type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
          </label>
        </div>
      </section>
    </div>
  )
}
