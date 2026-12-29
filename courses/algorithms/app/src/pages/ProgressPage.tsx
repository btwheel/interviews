import { Link } from 'react-router-dom'
import { phases, problems, units } from '../content'
import { useProgress } from '../store/progress'

export function ProgressPage() {
  const pr = useProgress()
  const days = new Set(pr.days)
  const cells = Array.from({ length: 26 * 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (26 * 7 - 1 - i))
    const k = d.toISOString().slice(0, 10)
    return { k, on: days.has(k) }
  })
  const solvedRefs = problems.filter((r) => pr.solved[r.problem.id])
  const byLang = (['ts', 'js', 'py'] as const).map(
    (l) => [l, solvedRefs.filter((r) => pr.solved[r.problem.id].lang === l).length] as const,
  )
  const hintless = solvedRefs.filter((r) => pr.solved[r.problem.id].hintsUsed === 0).length
  const ext = Object.keys(pr.ext).length
  return (
    <>
      <div className="head">
        <div className="eyebrow">PROGRESS</div>
        <h1>Where you stand</h1>
        <p className="lede">
          Saved in this browser only. A unit counts as done at 60% of its problems plus a passed quiz.
        </p>
      </div>
      <div className="stats">
        <div className="card stat">
          <b>{solvedRefs.length}</b>
          <span>problems solved here</span>
        </div>
        <div className="card stat">
          <b>{hintless}</b>
          <span>solved without hints</span>
        </div>
        <div className="card stat">
          <b>{ext}</b>
          <span>external problems ticked</span>
        </div>
        <div className="card stat">
          <b>{pr.days.length}</b>
          <span>days practised</span>
        </div>
      </div>
      <div className="section">
        <h2>Last 26 weeks</h2>
        <span className="small muted">{byLang.map(([l, n]) => `${l.toUpperCase()} ${n}`).join(' · ')}</span>
      </div>
      <div className="card">
        <div className="heat">
          {cells.map((c) => (
            <i key={c.k} className={c.on ? 'on' : ''} title={c.k} />
          ))}
        </div>
      </div>
      {phases.map((ph) => (
        <section key={ph.n}>
          <div className="section">
            <h2>
              Phase {ph.n}. {ph.title}
            </h2>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Unit</th>
                  <th>Status</th>
                  <th>Problems</th>
                  <th>Quiz</th>
                  <th>Practice ticked</th>
                </tr>
              </thead>
              <tbody>
                {units
                  .filter((u) => u.phase === ph.n)
                  .map((u) => {
                    const g = pr.unitProgress(u.id)
                    const q = pr.quiz[u.id]
                    const ticked = u.practice.filter((p) => pr.ext[`${p.site}:${p.slug ?? p.url ?? p.title}`]).length
                    return (
                      <tr key={u.id}>
                        <td>
                          <Link to={`/units/${u.id}`}>{u.title}</Link>
                        </td>
                        <td>
                          <span className="status">
                            <span className={`dot ${pr.unitStatus(u.id)}`} />
                            {pr.unitStatus(u.id)}
                          </span>
                        </td>
                        <td className="mono">
                          {g.solved}/{g.total}
                        </td>
                        <td className="mono">{q ? `${q.score}/${q.total}` : '–'}</td>
                        <td className="mono">
                          {ticked}/{u.practice.length}
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      <div className="spacer" />
      <button
        className="ghost small"
        onClick={() => {
          if (confirm('Delete all progress, code and notes saved in this browser? This cannot be undone.')) pr.reset()
        }}
      >
        Reset all progress
      </button>
    </>
  )
}
