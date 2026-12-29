import { Link } from 'react-router-dom'
import { roadmap, nodeById } from '../content/roadmap'
import { challenges } from '../content/challenges'
import { tickets } from '../content/tickets'
import { sqlExercises } from '../content/sqlExercises'
import { areas, allItems } from '../content/interview'
import { useProgress } from '../store/progress'
import { isCompleted, masteryPercent, nodeStatus, statusLabel, bestScore, threshold } from '../lib/mastery'

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

export function Progress() {
  const { state, update } = useProgress()
  const planNodes = roadmap.filter((n) => state.plan === '21' || n.day <= 14)
  const p0 = roadmap.filter((n) => n.priority === 'P0')
  const overall = masteryPercent(state, planNodes)
  const p0Mastery = masteryPercent(state, p0)
  const openRevision = state.revision.filter((r) => !r.done)
  const solved = challenges.filter((c) => state.challenges[c.id]?.passed).length
  const sqlSolved = sqlExercises.filter((e) => state.sql[e.id]?.passed).length
  const ticketsDone = tickets.filter((t) => state.tickets[t.id]?.done).length
  const interviewAvg = avg(state.interviews.map((r) => avg(Object.values(r.scores))))
  const pending = planNodes.filter((n) => !isCompleted(state, n) && nodeStatus(state, n) !== 'locked').slice(0, 5)

  const areaScores: Record<string, number[]> = {}
  state.interviews.forEach((r) => {
    const area = allItems.find((i) => i.q.id === r.questionId)?.area
    if (area) (areaScores[area] ??= []).push(avg(Object.values(r.scores)))
  })
  const weakInterview = Object.entries(areaScores).filter(([, v]) => avg(v) < 2.5).map(([k]) => k)

  const readiness = [
    { label: 'P0 module mastery', value: p0Mastery, target: 80 },
    { label: 'Coding challenges solved', value: Math.round((solved / Math.max(challenges.length, 1)) * 100), target: 75 },
    { label: 'SQL exercises passed', value: Math.round((sqlSolved / Math.max(sqlExercises.length, 1)) * 100), target: 80 },
    { label: 'Mock interview average', value: Math.round((interviewAvg / 4) * 100), target: 75 },
  ]

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Progress</h1>
          <p className="muted">How ready you are, what is weak, and what to retest. The daily plan is on <Link to="/">Today</Link>.</p>
        </div>
      </header>

      <div className="stats">
        <div className="stat"><span className="stat-num">{overall}%</span><span className="muted small">Overall mastery ({planNodes.length} modules)</span><div className="bar"><i style={{ width: `${overall}%` }} /></div></div>
        <div className="stat"><span className="stat-num">{solved}/{challenges.length}</span><span className="muted small">Algorithm challenges</span></div>
        <div className="stat"><span className="stat-num">{ticketsDone}/{tickets.length}</span><span className="muted small">Challenges, tickets, incidents</span></div>
      </div>

      <div className="grid2">
        <section className="card">
          <h2>Interview readiness</h2>
          {readiness.map((r) => (
            <div key={r.label} className="readiness">
              <div className="row between small"><span>{r.label}</span><span className={r.value >= r.target ? 'ok-text' : 'muted'}>{r.value}% / {r.target}%</span></div>
              <div className="bar"><i style={{ width: `${Math.min(r.value, 100)}%` }} className={r.value >= r.target ? 'ok' : ''} /></div>
            </div>
          ))}
        </section>

        <section className="card">
          <h2>P0 topics</h2>
          <ul className="list">
            {p0.map((n) => (
              <li key={n.id}>
                <Link to={`/lessons/${n.id}`}>{n.title}</Link>
                <span className="muted small"> quiz {bestScore(state, n.id)}% / {threshold(n)}%</span>
                <span className={`status st-${nodeStatus(state, n)}`}>{statusLabel[nodeStatus(state, n)]}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2>Weak areas and revision queue</h2>
          {openRevision.length === 0 && weakInterview.length === 0 && <p className="muted">Nothing queued. Failed knowledge checks and low interview scores land here.</p>}
          <ul className="list">
            {openRevision.map((r) => (
              <li key={r.id}>
                <div>
                  <Link to={`/lessons/${r.lessonId}`}>{nodeById[r.lessonId]?.title}</Link> · <strong>{r.concept}</strong>
                  <div className="muted small">{r.exercise}</div>
                </div>
                <button className="ghost small" onClick={() => update((s) => ({ ...s, revision: s.revision.map((x) => (x.id === r.id ? { ...x, done: true } : x)) }))}>Done</button>
              </li>
            ))}
            {weakInterview.map((t) => <li key={t}>Interview topic below 2.5/4: <Link to={`/interview?area=${t}`}>{areas.find((a) => a.id === t)?.label}</Link></li>)}
          </ul>
        </section>

        <section className="card">
          <h2>Upcoming assessments</h2>
          <ul className="list">
            {pending.map((n) => <li key={n.id}><Link to={`/lessons/${n.id}#knowledge-check`}>{n.title}</Link> <span className="muted small">Day {n.day} · pass {threshold(n)}%</span></li>)}
            <li><Link to="/interview">Checkpoint mock (Day 7) and full mock (Day 14)</Link></li>
          </ul>
        </section>

        <section className="card">
          <h2>Recent interview answers</h2>
          {state.interviews.length === 0 && <p className="muted">No answers yet. <Link to="/interview">Start with one question.</Link></p>}
          <ul className="list">
            {state.interviews.slice(-5).reverse().map((r) => (
              <li key={r.id}><span>{r.question.slice(0, 70)}{r.question.length > 70 ? '…' : ''}</span><span className="muted small">{avg(Object.values(r.scores)).toFixed(1)}/4</span></li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
