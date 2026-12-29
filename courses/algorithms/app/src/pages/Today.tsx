import { Link } from 'react-router-dom'
import { phases, problems, units } from '../content'
import { useProgress } from '../store/progress'
import { Icon } from '../components/Icons'
import { RoadmapGraph } from './Roadmap'

export function Today() {
  const pr = useProgress()
  const next =
    units.find((u) => pr.unitStatus(u.id) === 'started') ??
    units.find((u) => pr.unitStatus(u.id) === 'ready') ??
    units[0]
  const nextProblem = next?.problems.find((p) => !pr.solved[p.id])
  const g = next ? pr.unitProgress(next.id) : null
  const solved = problems.filter((r) => pr.solved[r.problem.id]).length
  const done = units.filter((u) => pr.isUnitDone(u.id)).length
  const due = pr.dueReviews(problems)
  const step = !g
    ? null
    : !g.read
      ? 'Read the lesson and the terms'
      : g.solved < Math.ceil(g.total * 0.6)
        ? `Solve problems (${g.solved} of ${Math.ceil(g.total * 0.6)} needed)`
        : !g.quiz
          ? 'Pass the quiz (70%)'
          : 'Finish the remaining problems or move on'
  return (
    <>
      <div className="head">
        <div className="eyebrow">TODAY</div>
        <h1>{solved === 0 ? 'Start with how algorithms are measured' : `Keep going: ${next?.title}`}</h1>
        <p className="lede">
          A prerequisite-ordered path through data structures and algorithms. Learn the idea, the words and the
          template, solve runnable problems in JavaScript, TypeScript or Python, then practise the most asked LeetCode,
          HackerRank and Codewars questions.
        </p>
      </div>
      <div className="stats">
        <div className="card stat">
          <b>
            {done}/{units.length}
          </b>
          <span>units done</span>
        </div>
        <div className="card stat">
          <b>
            {solved}/{problems.length}
          </b>
          <span>problems solved</span>
        </div>
        <div className="card stat">
          <b>{due.length}</b>
          <span>reviews due</span>
        </div>
        <div className="card stat">
          <b>{pr.streak}</b>
          <span>day streak</span>
        </div>
      </div>
      {next && g && (
        <>
          <div className="section">
            <h2>Up next</h2>
            <Link to="/roadmap">Full roadmap</Link>
          </div>
          <div className="grid2">
            <Link to={`/units/${next.id}`} className="card">
              <div className="row">
                <span className="unit-ico">
                  <Icon name={next.icon} />
                </span>
                <span className="chip">Phase {next.phase}</span>
                <span className="status">
                  <span className={`dot ${pr.unitStatus(next.id)}`} />
                  {pr.unitStatus(next.id)}
                </span>
              </div>
              <h3 style={{ marginTop: '0.7rem' }}>{next.title}</h3>
              <p className="muted">{next.summary}</p>
              <div className="bar">
                <i style={{ width: `${g.total ? (100 * g.solved) / g.total : 0}%` }} />
              </div>
              <p className="small" style={{ marginTop: '0.6rem' }}>
                <b>Next step:</b> {step}
              </p>
            </Link>
            {nextProblem ? (
              <Link to={`/problems/${nextProblem.id}`} className="card">
                <div className="row">
                  <span className={`chip ${nextProblem.difficulty}`}>{nextProblem.difficulty}</span>
                  <span className="chip">{nextProblem.pattern}</span>
                </div>
                <h3 style={{ marginTop: '0.7rem' }}>{nextProblem.title}</h3>
                <p className="muted">Next unsolved problem in {next.title}. Runs in your browser with tests.</p>
                <span className="button small">Open the editor</span>
              </Link>
            ) : (
              <Link to={`/units/${next.id}?tab=quiz`} className="card">
                <h3>Quiz</h3>
                <p className="muted">All problems solved. Take the quiz to close the unit.</p>
              </Link>
            )}
          </div>
        </>
      )}
      {due.length > 0 && (
        <>
          <div className="section">
            <h2>Spaced review</h2>
            <Link to="/review">All {due.length}</Link>
          </div>
          <div className="list-box">
            {due.slice(0, 4).map(({ problem: p, unit }) => (
              <Link key={p.id} to={`/problems/${p.id}`} className="prob-row">
                <span className="tick">
                  <Icon name="refresh" size={12} />
                </span>
                <span>
                  <b>{p.title}</b>
                  <span className="sub">{unit.title} · solve it again from a blank editor</span>
                </span>
                <span className={`chip ${p.difficulty}`}>{p.difficulty}</span>
                <span />
              </Link>
            ))}
          </div>
        </>
      )}
      <div className="section">
        <h2>Map</h2>
      </div>
      <RoadmapGraph />
      <div className="section">
        <h2>Phases</h2>
      </div>
      <div className="cards">
        {phases.map((ph) => {
          const us = units.filter((u) => u.phase === ph.n)
          const tot = us.reduce((n, u) => n + u.problems.length, 0)
          const sol = us.reduce((n, u) => n + u.problems.filter((p) => pr.solved[p.id]).length, 0)
          return (
            <div key={ph.n} className="card">
              <div className="eyebrow mono small muted">PHASE {ph.n}</div>
              <h3>{ph.title}</h3>
              <p className="small muted">{ph.note}</p>
              <div className="bar">
                <i style={{ width: `${tot ? (100 * sol) / tot : 0}%` }} />
              </div>
              <p className="small muted" style={{ marginTop: '0.4rem' }}>
                {sol}/{tot} problems · {us.filter((u) => pr.isUnitDone(u.id)).length}/{us.length} units
              </p>
            </div>
          )
        })}
      </div>
    </>
  )
}
