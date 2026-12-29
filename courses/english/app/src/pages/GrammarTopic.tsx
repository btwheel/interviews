import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { TOPICS, isRight, topicById, type GrammarDetail } from '../content/grammar'
import { TASKS } from '../content/writing'
import { TURKISH_TRAPS } from '../content/mistakes'
import { Tappable } from '../components/WordPopup'
import { speak } from '../lib/speech'
import { coachJson } from '../lib/coach'
import { addMistakes, uid, useStore, useStudyTimer, type Feedback } from '../lib/store'

export default function GrammarTopic() {
  useStudyTimer('grammar')
  const { id = '' } = useParams()
  const { state, update } = useStore()
  const t = topicById[id]
  if (!t)
    return (
      <p>
        Unknown topic. <Link to="/grammar">All topics</Link>
      </p>
    )
  const i = TOPICS.indexOf(t)
  const prev = TOPICS[i - 1]
  const next = TOPICS[i + 1]
  const d = t.detail
  const mine = state.mistakes.filter((m) => m.topic === id)
  const traps = TURKISH_TRAPS.filter((x) => x.topic === id)
  const tasks = TASKS.filter((x) => x.grammar.includes(id))
  const g = state.grammar[id]
  return (
    <div className="stack" style={{ gap: 8 }}>
      <Link to="/grammar">← Grammar</Link>
      <div className="row" style={{ gap: 8 }}>
        <span className="tag lvl">{t.level}</span>
        <span className="tag">{t.group}</span>
        {g && (
          <span className="tag">
            {g.right}/{g.tries} exercises right
          </span>
        )}
      </div>
      <h1>{t.title}</h1>
      {!d ? (
        <p className="muted">
          This lesson is being written. Meanwhile, practise it in <Link to="/writing">Writing</Link>.
        </p>
      ) : (
        <Lesson id={id} d={d} />
      )}

      {(mine.length > 0 || traps.length > 0) && (
        <section>
          <h2>Your mistakes on this topic</h2>
          <div className="stack">
            {mine.map((m) => (
              <div key={m.id} className="err" style={{ opacity: m.fixed ? 0.55 : 1 }}>
                <div>
                  <del>{m.original}</del> → <ins>{m.correction}</ins>
                </div>
                <small>
                  {m.explanation} · from {m.source}, {new Date(m.date).toLocaleDateString('en-GB')}
                </small>
                <div>
                  <button
                    className="small ghost"
                    onClick={() =>
                      update((s) => ({
                        ...s,
                        mistakes: s.mistakes.map((x) => (x.id === m.id ? { ...x, fixed: !x.fixed } : x)),
                      }))
                    }
                  >
                    {m.fixed ? 'Mark as open' : 'I’ve got it now ✓'}
                  </button>
                </div>
              </div>
            ))}
            {traps.map((x, k) => (
              <div key={k} className="err unnatural">
                <div>
                  <del>{x.wrong}</del> → <ins>{x.right}</ins>
                </div>
                <small>Turkish speaker trap: {x.why}</small>
              </div>
            ))}
          </div>
        </section>
      )}

      {tasks.length > 0 && (
        <section>
          <h2>Use it in writing</h2>
          <div className="row">
            {tasks.map((x) => (
              <Link key={x.id} to={`/writing/${x.id}`} className="btn">
                {x.title} <span className="tag lvl">{x.level}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <hr />
      <div className="row between">
        {prev ? <Link to={`/grammar/${prev.id}`}>← {prev.title}</Link> : <span />}
        {next && <Link to={`/grammar/${next.id}`}>{next.title} →</Link>}
      </div>
    </div>
  )
}

function Lesson({ id, d }: { id: string; d: GrammarDetail }) {
  const [tab, setTab] = useState<'learn' | 'practice' | 'quiz' | 'write'>('learn')
  useEffect(() => {
    setTab('learn')
  }, [id])
  return (
    <>
      <p className="lead">{d.summary}</p>
      <div className="note teal">{d.tr}</div>
      <div className="tabs">
        <button className={tab === 'learn' ? 'on' : ''} onClick={() => setTab('learn')}>
          Learn
        </button>
        <button className={tab === 'practice' ? 'on' : ''} onClick={() => setTab('practice')}>
          Exercises ({d.exercises.length})
        </button>
        <button className={tab === 'quiz' ? 'on' : ''} onClick={() => setTab('quiz')}>
          Quiz
        </button>
        <button className={tab === 'write' ? 'on' : ''} onClick={() => setTab('write')}>
          Your sentences
        </button>
      </div>
      {tab === 'learn' && (
        <div className="stack" style={{ gap: 16 }}>
          <table>
            <thead>
              <tr>
                <th>Form</th>
                <th>Structure</th>
                <th>Example</th>
              </tr>
            </thead>
            <tbody>
              {d.form.map((f, i) => (
                <tr key={i}>
                  <td>
                    <b>{f[0]}</b>
                  </td>
                  <td>
                    <code>{f[1]}</code>
                  </td>
                  <td>{f[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div>
            <h3>Rules</h3>
            <ul>
              {d.rules.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Examples</h3>
            <div className="list">
              {d.examples.map((e, i) => (
                <div key={i} className="row">
                  <span style={{ flex: 1, fontFamily: 'var(--serif)', fontSize: '1.05rem' }}>
                    <Tappable text={e} source={`grammar:${id}`} />
                  </span>
                  <button className="ghost small" onClick={() => speak(e, 0.95)} aria-label="Listen">
                    ▶
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3>Typical mistakes</h3>
            <div className="stack">
              {d.mistakes.map((m, i) => (
                <div key={i} className="err">
                  <div>
                    <del>{m.wrong}</del> → <ins>{m.right}</ins>
                  </div>
                  <small>{m.why}</small>
                </div>
              ))}
            </div>
          </div>
          {d.oxford && <small>In Oxford courses: {d.oxford}</small>}
        </div>
      )}
      {tab === 'practice' && <Exercises id={id} d={d} />}
      {tab === 'quiz' && <Quiz id={id} d={d} />}
      {tab === 'write' && <OwnSentences id={id} />}
    </>
  )
}

function Exercises({ id, d }: { id: string; d: GrammarDetail }) {
  const { update } = useStore()
  const [answers, setAnswers] = useState<string[]>(() => d.exercises.map(() => ''))
  const [checked, setChecked] = useState<(boolean | null)[]>(() => d.exercises.map(() => null))
  const check = (i: number) => {
    if (!answers[i].trim() || checked[i] !== null) return
    const ok = isRight(answers[i], d.exercises[i].a)
    setChecked((c) => c.map((x, k) => (k === i ? ok : x)))
    update((s) => {
      const g = s.grammar[id] ?? { tries: 0, right: 0, last: 0 }
      const next = {
        ...s,
        grammar: { ...s.grammar, [id]: { ...g, tries: g.tries + 1, right: g.right + (ok ? 1 : 0), last: Date.now() } },
      }
      if (ok) return next
      const e = d.exercises[i]
      return {
        ...next,
        mistakes: [
          {
            id: uid(),
            topic: id,
            original: e.q.replace('___', answers[i]),
            correction: e.q.replace('___', e.a[0]),
            explanation: e.hint ?? 'Exercise answer',
            source: 'grammar' as const,
            date: Date.now(),
          },
          ...next.mistakes,
        ].slice(0, 500),
      }
    })
  }
  const right = checked.filter((x) => x === true).length
  const total = checked.filter((x) => x !== null).length
  return (
    <div className="stack">
      <div className="row between">
        <small>Type the missing words. Enter checks one line. Contractions count.</small>
        {total > 0 && (
          <span className="tag lvl">
            {right}/{total}
          </span>
        )}
      </div>
      <div className="list">
        {d.exercises.map((e, i) => {
          const [before, after] = e.q.split('___')
          return (
            <div key={i}>
              <div className="row" style={{ gap: 6 }}>
                <span className="muted" style={{ width: 22 }}>
                  {i + 1}.
                </span>
                <span>{before}</span>
                <input
                  className="gap"
                  value={answers[i]}
                  disabled={checked[i] !== null}
                  onChange={(ev) => setAnswers((a) => a.map((x, k) => (k === i ? ev.target.value : x)))}
                  onKeyDown={(ev) => ev.key === 'Enter' && check(i)}
                  style={{
                    borderColor: checked[i] === true ? 'var(--good)' : checked[i] === false ? 'var(--bad)' : undefined,
                  }}
                  aria-label={`Answer ${i + 1}`}
                />
                <span>{after}</span>
                {checked[i] === null ? (
                  <button className="small" onClick={() => check(i)}>
                    Check
                  </button>
                ) : checked[i] ? (
                  <span className="ok">✓</span>
                ) : (
                  <span className="error">✗ {e.a[0]}</span>
                )}
              </div>
              {checked[i] === false && e.hint && <small style={{ marginLeft: 28 }}>{e.hint}</small>}
            </div>
          )
        })}
      </div>
      <div className="row">
        <button
          onClick={() => {
            setAnswers(d.exercises.map(() => ''))
            setChecked(d.exercises.map(() => null))
          }}
        >
          Try again
        </button>
        {total === d.exercises.length && (
          <span className={right >= 8 ? 'ok' : 'error'}>
            {right >= 8 ? 'Well done. Try the quiz.' : 'Read the rules again and retry the red ones.'}
          </span>
        )}
      </div>
    </div>
  )
}

function Quiz({ id, d }: { id: string; d: GrammarDetail }) {
  const { update } = useStore()
  const [picked, setPicked] = useState<(number | null)[]>(() => d.quiz.map(() => null))
  const score = picked.filter((p, i) => p === d.quiz[i].answer).length
  const finished = picked.every((p) => p !== null)
  useEffect(() => {
    if (finished)
      update((s) => ({
        ...s,
        grammar: {
          ...s.grammar,
          [id]: { ...(s.grammar[id] ?? { tries: 0, right: 0, last: 0 }), quiz: score, last: Date.now() },
        },
      }))
  }, [finished, score, id, update])
  return (
    <div className="stack">
      {d.quiz.map((q, i) => (
        <div key={i} className="card">
          <b>
            {i + 1}. {q.q}
          </b>
          <div className="stack" style={{ gap: 6, marginTop: 8 }}>
            {q.options.map((o, k) => {
              const p = picked[i]
              const cls = p === null ? '' : k === q.answer ? 'on' : k === p ? 'accent' : ''
              return (
                <button
                  key={k}
                  className={cls}
                  style={{ justifyContent: 'flex-start' }}
                  disabled={p !== null}
                  onClick={() => setPicked((x) => x.map((y, j) => (j === i ? k : y)))}
                >
                  {String.fromCharCode(65 + k)}. {o}
                </button>
              )
            })}
          </div>
          {picked[i] !== null && (
            <small className={picked[i] === q.answer ? 'ok' : 'error'}>
              {picked[i] === q.answer ? 'Correct. ' : 'Not quite. '}
              {q.why}
            </small>
          )}
        </div>
      ))}
      {finished && (
        <div className="row">
          <span className="tag lvl">
            {score}/{d.quiz.length}
          </span>
          <button onClick={() => setPicked(d.quiz.map(() => null))}>Retake</button>
        </div>
      )}
    </div>
  )
}

function OwnSentences({ id }: { id: string }) {
  const { state, update } = useStore()
  const t = topicById[id]
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState<
    { correct: boolean; corrected: string; errors: Feedback['errors']; comment: string; text: string }[]
  >([])
  const [err, setErr] = useState('')
  const check = async () => {
    if (!text.trim()) return
    setBusy(true)
    setErr('')
    try {
      const r = await coachJson<{ correct: boolean; corrected: string; errors: Feedback['errors']; comment: string }>({
        mode: 'check',
        topic: t.title,
        instruction: `Write a sentence using ${t.title}.`,
        text,
        level: state.level,
      })
      setRes((x) => [{ ...r, text }, ...x])
      update((s) => {
        const g = s.grammar[id] ?? { tries: 0, right: 0, last: 0 }
        const withScore = {
          ...s,
          grammar: {
            ...s.grammar,
            [id]: { ...g, tries: g.tries + 1, right: g.right + (r.correct ? 1 : 0), last: Date.now() },
          },
        }
        return r.errors.length ? addMistakes(withScore, r.errors, 'sentence') : withScore
      })
      setText('')
    } catch (e) {
      setErr((e as Error).message)
    }
    setBusy(false)
  }
  return (
    <div className="stack">
      <p className="sub">
        Write your own sentences with <b>{t.title}</b> about your life or work. Claude checks each one; mistakes go to
        your review list.
      </p>
      <textarea
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write one sentence…"
        onKeyDown={(e) => e.key === 'Enter' && (e.metaKey || e.ctrlKey) && check()}
      />
      <div className="row">
        <button className="primary" onClick={check} disabled={busy || !text.trim()}>
          {busy ? 'Checking…' : 'Check sentence'}
        </button>
        <small>⌘ Enter</small>
      </div>
      {err && <p className="error">{err}</p>}
      {res.map((r, i) => (
        <div key={i} className={r.correct ? 'card' : 'err'}>
          <div>
            {r.correct ? (
              <span className="ok">✓ {r.text}</span>
            ) : (
              <>
                <del>{r.text}</del>
                <br />
                <ins>{r.corrected}</ins>
              </>
            )}
          </div>
          <small>{r.comment}</small>
          {r.errors
            .filter((e) => e.topic !== id && topicById[e.topic])
            .map((e, k) => (
              <div key={k}>
                <Link to={`/grammar/${e.topic}`} className="tag warn">
                  Also review: {topicById[e.topic].title}
                </Link>
              </div>
            ))}
        </div>
      ))}
    </div>
  )
}
