import { useState } from 'react'
import { Link } from 'react-router-dom'
import { topicById } from '../content/grammar'
import { SKILLS, streak, useStore, weakTopics, type State } from '../lib/store'

export default function Progress() {
  const { state, update } = useStore()
  const [showFixed, setShowFixed] = useState(false)
  const weak = weakTopics(state)
  const days = Object.keys(state.log).sort()
  const totals = SKILLS.map((s) => ({ ...s, m: Object.values(state.log).reduce((a, d) => a + (d[s.id] ?? 0), 0) }))
  const all = totals.reduce((a, b) => a + b.m, 0)
  const max = Math.max(1, ...totals.map((t) => t.m))
  const mistakes = state.mistakes.filter((m) => showFixed || !m.fixed)
  const known = Object.values(state.words).filter((w) => w.s === 'known').length
  const learning = Object.values(state.words).filter((w) => w.s === 'learning').length
  const episodes = state.series.reduce((a, s) => a + s.log.length, 0)

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `english-studio-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
  }
  const importData = async (f: File) => {
    try {
      const data = JSON.parse(await f.text()) as Partial<State>
      if (typeof data !== 'object' || !data.log) throw new Error()
      if (confirm('Replace your current progress with this backup?')) update((s) => ({ ...s, ...data }))
    } catch {
      alert('This is not an English studio backup file.')
    }
  }

  return (
    <div className="stack" style={{ gap: 18 }}>
      <h1>Progress and mistakes</h1>
      <div className="grid">
        <div className="card">
          <div className="stat">
            {Math.round(all / 60)}h {all % 60}m
          </div>
          <small>
            total over {days.length} days · {streak(state.log)} day streak
          </small>
        </div>
        <div className="card">
          <div className="stat">{known}</div>
          <small>
            words known · {learning} learning · {state.saved.length} saved
          </small>
        </div>
        <div className="card">
          <div className="stat">{episodes}</div>
          <small>
            episodes logged · {state.writing.length} texts written · {state.conversations.length} conversations
          </small>
        </div>
      </div>

      <section>
        <h2>Time by skill</h2>
        <div className="list">
          {totals.map((t) => (
            <div key={t.id} className="row">
              <span style={{ width: 110 }}>{t.label}</span>
              <span className="bar" style={{ flex: 1 }}>
                <i style={{ width: `${(t.m / max) * 100}%` }} />
              </span>
              <span className="muted" style={{ width: 70, textAlign: 'right' }}>
                {t.m} min
              </span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Grammar to review</h2>
        {weak.length === 0 ? (
          <p className="muted">
            Nothing yet. Mistakes from writing, speaking and exercises are grouped here by grammar topic.
          </p>
        ) : (
          <div className="list">
            {weak.map(([id, n]) => (
              <Link key={id} to={`/grammar/${id}`} className="item">
                <span className="tag lvl">{topicById[id]?.level ?? '?'}</span>
                <span style={{ flex: 1 }}>{topicById[id]?.title ?? id}</span>
                <span className="tag warn">{n}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="row between">
          <h2 style={{ margin: 0 }}>All mistakes</h2>
          <label className="row" style={{ gap: 6 }}>
            <input type="checkbox" checked={showFixed} onChange={(e) => setShowFixed(e.target.checked)} /> Show fixed
          </label>
        </div>
        <div className="stack" style={{ marginTop: 12 }}>
          {mistakes.length === 0 && <p className="muted">No open mistakes.</p>}
          {mistakes.slice(0, 120).map((m) => (
            <div key={m.id} className="err" style={{ opacity: m.fixed ? 0.55 : 1 }}>
              <div>
                <del>{m.original}</del> → <ins>{m.correction}</ins>
              </div>
              <small>{m.explanation}</small>
              <div className="row" style={{ gap: 6, marginTop: 4 }}>
                <span className="tag">{m.source}</span>
                {topicById[m.topic] && (
                  <Link to={`/grammar/${m.topic}`} className="tag lvl">
                    {topicById[m.topic].title}
                  </Link>
                )}
                <small>{new Date(m.date).toLocaleDateString('en-GB')}</small>
                <span className="spacer" />
                <button
                  className="ghost small"
                  onClick={() =>
                    update((s) => ({
                      ...s,
                      mistakes: s.mistakes.map((x) => (x.id === m.id ? { ...x, fixed: !x.fixed } : x)),
                    }))
                  }
                >
                  {m.fixed ? 'Reopen' : 'Fixed ✓'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Backup</h2>
        <p className="sub">
          Your progress lives in this browser. Download a backup now and then, or move it to another browser.
        </p>
        <div className="row">
          <button onClick={exportData}>Download backup</button>
          <label className="btn">
            Restore from file
            <input
              type="file"
              accept="application/json"
              hidden
              onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])}
            />
          </label>
        </div>
      </section>
    </div>
  )
}
