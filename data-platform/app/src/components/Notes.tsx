import { useProgress } from '../store/progress'

export function NotesBox({ noteKey, title = 'Notes' }: { noteKey: string; title?: string }) {
  const { state, update } = useProgress()
  return (
    <section className="card">
      <h2>{title}</h2>
      <textarea
        rows={5}
        value={state.notes[noteKey] ?? ''}
        placeholder="Your own words. Saved automatically in this browser."
        onChange={(e) => update((s) => ({ ...s, notes: { ...s.notes, [noteKey]: e.target.value } }))}
      />
    </section>
  )
}

export function BookmarkButton({ path, label }: { path: string; label: string }) {
  const { state, update } = useProgress()
  const on = state.bookmarks.some((b) => b.path === path)
  return (
    <button
      className={on ? 'ghost small on' : 'ghost small'}
      onClick={() => update((s) => ({ ...s, bookmarks: on ? s.bookmarks.filter((b) => b.path !== path) : [...s.bookmarks, { path, label }] }))}
      aria-pressed={on}
    >
      {on ? '★ Bookmarked' : '☆ Bookmark'}
    </button>
  )
}
