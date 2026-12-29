import { Link } from 'react-router-dom'
import { labs } from '../content/labs'
import { nodeById } from '../content/roadmap'
import { sqlExercises } from '../content/sqlExercises'
import { useProgress } from '../store/progress'

export function LabsPage() {
  const { state } = useProgress()
  const sqlPassed = sqlExercises.filter((e) => state.sql[e.id]?.passed).length
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Code labs</h1>
          <p className="muted">
            The SQL lab runs a real PostgreSQL (PGlite, compiled to WebAssembly) in this tab. The other labs run on your machine with Docker or a local toolchain:
            each one gives starter files, steps, tests to run and a reference solution. Nothing here pretends to run Kafka or Kubernetes in the browser.
          </p>
        </div>
      </header>
      <div className="cards">
        <Link to="/labs/sql" className="card link-card">
          <div className="row between"><span className="kind kind-ticket">In browser</span><span className="muted small">{sqlPassed}/{sqlExercises.length} solved</span></div>
          <h3>SQL lab: analytics on a brokerage dataset</h3>
          <p className="muted small">Joins, aggregation, window functions, CTEs, gaps and islands, deduplication, keyset pagination and EXPLAIN on a seeded PostgreSQL database.</p>
        </Link>
        {labs.filter((l) => l.id !== 'lab-sql').map((l) => {
          const p = state.labs[l.id]
          const checks = p ? Object.values(p.checks).filter(Boolean).length : 0
          return (
            <Link key={l.id} to={`/labs/${l.id}`} className="card link-card">
              <div className="row between">
                <span className="kind kind-challenge">Local</span>
                <span className={p?.done ? 'status st-completed' : 'muted small'}>{p?.done ? 'Done' : `${checks}/${l.steps.length} steps`}</span>
              </div>
              <h3>{l.title}</h3>
              <p className="muted small">{l.objective}</p>
              <p className="small label-line">Module: {nodeById[l.roadmap]?.title ?? l.roadmap}</p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
