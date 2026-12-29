import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { TASKS } from '../content/writing'
import { topicById } from '../content/grammar'
import FeedbackView from '../components/FeedbackView'
import { coachJson } from '../lib/coach'
import { addMistakes, uid, useStore, useStudyTimer, type Feedback } from '../lib/store'

export default function WritingTask() {
  useStudyTimer('write')
  const { id = '' } = useParams()
  const { state, update } = useStore()
  const t = TASKS.find((x) => x.id === id)
  const draftKey = `english-draft-${id}`
  const [text, setText] = useState(() => localStorage.getItem(draftKey) ?? '')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  useEffect(() => {
    localStorage.setItem(draftKey, text)
  }, [text, draftKey])
  if (!t)
    return (
      <p>
        Unknown task. <Link to="/writing">All tasks</Link>
      </p>
    )
  const history = state.writing.filter((w) => w.taskId === id).sort((a, b) => b.date - a.date)
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const shown = history.find((h) => h.id === open) ?? history[0]

  const submit = async () => {
    setBusy(true)
    setErr('')
    try {
      const fb = await coachJson<Feedback>({
        mode: 'writing',
        level: state.level,
        register: t.register,
        task: `${t.prompt}\nInclude: ${t.include.join('; ')}.\nLength: ${t.words[0]}-${t.words[1]} words.\nGrammar this task practises: ${t.grammar.map((g) => topicById[g]?.title ?? g).join(', ')}.`,
        text,
      })
      const attempt = { id: uid(), taskId: id, text, date: Date.now(), feedback: fb }
      update((s) => addMistakes({ ...s, writing: [attempt, ...s.writing].slice(0, 300) }, fb.errors, 'writing'))
      setOpen(attempt.id)
      localStorage.removeItem(draftKey)
      setText('')
    } catch (e) {
      setErr((e as Error).message)
    }
    setBusy(false)
  }

  return (
    <div className="stack" style={{ gap: 14 }}>
      <Link to="/writing">← Writing</Link>
      <div className="row" style={{ gap: 6 }}>
        <span className="tag lvl">{t.level}</span>
        <span className="tag">{t.category}</span>
        <span className="tag">{t.register}</span>
      </div>
      <h1>{t.title}</h1>
      <div className="card">
        <p className="lead" style={{ margin: 0 }}>
          {t.prompt}
        </p>
        <div className="row" style={{ marginTop: 10, alignItems: 'start' }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <b>Include</b>
            <ul style={{ margin: '4px 0' }}>
              {t.include.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <b>Grammar it tests</b>
            <div className="row" style={{ gap: 6, marginTop: 6 }}>
              {t.grammar.map(
                (g) =>
                  topicById[g] && (
                    <Link key={g} to={`/grammar/${g}`} className="tag lvl">
                      {topicById[g].title}
                    </Link>
                  ),
              )}
            </div>
          </div>
        </div>
      </div>
      <textarea
        rows={12}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write your text here. Your draft is saved as you type."
        spellCheck={false}
      />
      <div className="row">
        <span className={words < t.words[0] || words > t.words[1] * 1.3 ? 'muted' : 'ok'}>
          {words} words (aim {t.words[0]}–{t.words[1]})
        </span>
        <span className="spacer" />
        <button className="primary" onClick={submit} disabled={busy || words < 5}>
          {busy ? 'Claude is marking it… (about 30 s)' : 'Get feedback'}
        </button>
      </div>
      <small>Spell check is off on purpose: find your own mistakes first.</small>
      {err && <p className="error">{err}</p>}

      {shown?.feedback && (
        <section>
          <h2>Feedback · {new Date(shown.date).toLocaleString('en-GB')}</h2>
          <details style={{ marginBottom: 12 }}>
            <summary>Your text</summary>
            <p style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{shown.text}</p>
          </details>
          <FeedbackView fb={shown.feedback} />
        </section>
      )}
      {history.length > 1 && (
        <section>
          <h3>Earlier attempts</h3>
          <div className="row">
            {history.map((h) => (
              <button key={h.id} className={`small ${h.id === shown?.id ? 'on' : ''}`} onClick={() => setOpen(h.id)}>
                {new Date(h.date).toLocaleDateString('en-GB')} · {h.feedback?.errors.length ?? 0} corrections
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
