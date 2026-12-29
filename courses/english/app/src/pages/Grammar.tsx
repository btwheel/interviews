import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TOPICS } from '../content/grammar'
import { LEVELS } from '../content/syllabus'
import { TURKISH_TRAPS } from '../content/mistakes'
import { useStore, useStudyTimer, weakTopics } from '../lib/store'

export default function Grammar() {
  useStudyTimer('grammar')
  const { state } = useStore()
  const [tab, setTab] = useState<'course' | 'traps'>('course')
  const weak = new Map(weakTopics(state))
  const done = TOPICS.filter((t) => (state.grammar[t.id]?.tries ?? 0) >= 10).length
  return (
    <div>
      <h1>Grammar</h1>
      <p className="lead">
        {TOPICS.length} topics from A1 to C1, in the order of the British Council / EAQUALS Core Inventory and Oxford’s
        English File and Oxford English Grammar Course. Each topic: explanation in English and Turkish, form, rules,
        examples, typical mistakes, exercises and a quiz.
      </p>
      <div className="row" style={{ marginBottom: 8 }}>
        <span className="tag lvl">
          {done} of {TOPICS.length} practised
        </span>
        {weak.size > 0 && <span className="tag warn">{weak.size} topics to review</span>}
      </div>
      <div className="tabs">
        <button className={tab === 'course' ? 'on' : ''} onClick={() => setTab('course')}>
          Course
        </button>
        <button className={tab === 'traps' ? 'on' : ''} onClick={() => setTab('traps')}>
          Turkish speaker traps
        </button>
      </div>
      {tab === 'traps' ? (
        <div className="stack">
          <p className="sub">
            Mistakes that come from Turkish grammar or false friends. Each links to the lesson that fixes it.
          </p>
          {TURKISH_TRAPS.map((t, i) => (
            <div key={i} className="err">
              <div>
                <del>{t.wrong}</del> → <ins>{t.right}</ins>
              </div>
              <small>{t.why}</small>{' '}
              <Link to={`/grammar/${t.topic}`} className="tag lvl">
                {TOPICS.find((x) => x.id === t.topic)?.title}
              </Link>
            </div>
          ))}
        </div>
      ) : (
        LEVELS.map((lvl) => (
          <section key={lvl}>
            <h2 className="row" style={{ gap: 10 }}>
              {lvl}
              {lvl === state.level && <span className="tag lvl">your level</span>}
            </h2>
            <div className="list">
              {TOPICS.filter((t) => t.level === lvl).map((t) => {
                const g = state.grammar[t.id]
                const pct = g?.tries ? Math.round((g.right / g.tries) * 100) : null
                return (
                  <Link key={t.id} to={`/grammar/${t.id}`} className="item">
                    <span style={{ flex: 1 }}>
                      {t.title}
                      <br />
                      <small>{t.group}</small>
                    </span>
                    {!t.detail && <span className="tag">coming</span>}
                    {weak.has(t.id) && <span className="tag warn">review</span>}
                    {g?.quiz !== undefined && <span className="tag">quiz {g.quiz}/5</span>}
                    {pct !== null && (
                      <span className={`tag ${pct >= 80 ? 'good' : pct < 60 ? 'bad' : ''}`}>{pct}%</span>
                    )}
                  </Link>
                )
              })}
            </div>
          </section>
        ))
      )}
    </div>
  )
}
