import { Link } from 'react-router-dom'
import { problems } from '../content'
import { useProgress } from '../store/progress'
import { Icon } from '../components/Icons'

export function ReviewPage() {
  const pr = useProgress()
  const due = pr.dueReviews(problems)
  const solved = problems.filter((r) => pr.solved[r.problem.id])
  const nextDue = (id: string) => {
    const v = pr.solved[id]
    const days = [3, 7, 21, 60][Math.min(v.reviews, 3)]
    return new Date((v.reviewedAt ?? v.at) + days * 864e5).toLocaleDateString()
  }
  return (
    <>
      <div className="head">
        <div className="eyebrow">SPACED REVIEW</div>
        <h1>Solve it again, from a blank editor</h1>
        <p className="lede">
          Recognising a pattern a week later is what interviews test. A solved problem comes back after 3 days, then 7,
          21 and 60. Passing it again pushes it further out.
        </p>
      </div>
      <div className="section">
        <h2>Due now ({due.length})</h2>
      </div>
      {due.length === 0 ? (
        <p className="muted">Nothing due. Solve new problems; they will come back here.</p>
      ) : (
        <div className="list-box">
          {due.map(({ problem: p, unit }) => (
            <Link key={p.id} to={`/problems/${p.id}?fresh=1`} className="prob-row">
              <span className="tick">
                <Icon name="refresh" size={12} />
              </span>
              <span>
                <b>{p.title}</b>
                <span className="sub">
                  {unit.title} · {p.pattern} · reviewed {pr.solved[p.id].reviews} times
                </span>
              </span>
              <span className={`chip ${p.difficulty}`}>{p.difficulty}</span>
              <span />
            </Link>
          ))}
        </div>
      )}
      <div className="section">
        <h2>Scheduled ({solved.length - due.length})</h2>
      </div>
      <div className="list-box">
        {solved
          .filter((r) => !due.includes(r))
          .map(({ problem: p, unit }) => (
            <Link key={p.id} to={`/problems/${p.id}`} className="prob-row">
              <span className="tick on">
                <Icon name="check" size={12} />
              </span>
              <span>
                <b>{p.title}</b>
                <span className="sub">
                  {unit.title} · next review {nextDue(p.id)}
                </span>
              </span>
              <span className={`chip ${p.difficulty}`}>{p.difficulty}</span>
              <span />
            </Link>
          ))}
      </div>
    </>
  )
}
