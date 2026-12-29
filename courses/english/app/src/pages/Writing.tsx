import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TASKS, type WritingTask } from '../content/writing'
import { WRITE } from '../content/resources'
import Resources from '../components/Resources'
import { useStore, useStudyTimer, weakTopics } from '../lib/store'

const CATEGORIES = [...new Set(TASKS.map((t) => t.category))] as WritingTask['category'][]

export default function Writing() {
  useStudyTimer('write')
  const { state } = useStore()
  const [cat, setCat] = useState<'all' | 'weak' | WritingTask['category']>('all')
  const weak = new Set(
    weakTopics(state)
      .slice(0, 6)
      .map(([id]) => id),
  )
  const tasks = TASKS.filter((t) =>
    cat === 'all' ? true : cat === 'weak' ? t.grammar.some((g) => weak.has(g)) : t.category === cat,
  )
  const recent = [...state.writing].sort((a, b) => b.date - a.date).slice(0, 5)
  return (
    <div>
      <h1>Writing</h1>
      <p className="lead">
        Real situations: Slack messages, emails, pull requests, a complaint to a hotel, an awkward apology. Each task
        tests the grammar you learn; Claude marks your text like an examiner and sends every mistake back to its grammar
        lesson.
      </p>
      <div className="row" style={{ gap: 6, margin: '18px 0' }}>
        <button className={`small ${cat === 'all' ? 'on' : ''}`} onClick={() => setCat('all')}>
          All ({TASKS.length})
        </button>
        {weak.size > 0 && (
          <button className={`small ${cat === 'weak' ? 'on' : ''}`} onClick={() => setCat('weak')}>
            Practise my weak grammar
          </button>
        )}
        {CATEGORIES.map((c) => (
          <button key={c} className={`small ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="grid">
        {tasks.map((t) => {
          const tries = state.writing.filter((w) => w.taskId === t.id)
          return (
            <Link
              key={t.id}
              to={`/writing/${t.id}`}
              className="card"
              style={{ color: 'inherit', textDecoration: 'none', opacity: t.level > state.level ? 0.75 : 1 }}
            >
              <div className="row" style={{ gap: 6, marginBottom: 6 }}>
                <span className="tag lvl">{t.level}</span>
                <span className="tag">{t.register}</span>
                <span className="tag">
                  {t.words[0]}–{t.words[1]} words
                </span>
                {tries.length > 0 && <span className="tag good">done ×{tries.length}</span>}
              </div>
              <h3>{t.title}</h3>
              <p className="muted" style={{ margin: 0 }}>
                {t.prompt.length > 140 ? t.prompt.slice(0, 140) + '…' : t.prompt}
              </p>
            </Link>
          )
        })}
      </div>
      {recent.length > 0 && (
        <>
          <h2>Recent</h2>
          <div className="list">
            {recent.map((w) => {
              const t = TASKS.find((x) => x.id === w.taskId)
              return (
                <Link key={w.id} to={`/writing/${w.taskId}`} className="item">
                  <span style={{ flex: 1 }}>
                    {t?.title ?? w.taskId}
                    <br />
                    <small>{new Date(w.date).toLocaleString('en-GB')}</small>
                  </span>
                  {w.feedback?.level && <span className="tag lvl">{w.feedback.level}</span>}
                  {w.feedback && (
                    <span className={`tag ${w.feedback.errors.length ? 'warn' : 'good'}`}>
                      {w.feedback.errors.length} corrections
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        </>
      )}
      <h2>Writing help</h2>
      <Resources items={WRITE} />
    </div>
  )
}
