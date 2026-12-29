import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { problems, units } from '../content'
import { useProgress } from '../store/progress'
import type { Difficulty } from '../types'

export function MockPage() {
  const pr = useProgress()
  const nav = useNavigate()
  const [minutes, setMinutes] = useState(45)
  const [diff, setDiff] = useState<Difficulty | 'any'>('medium')
  const [scope, setScope] = useState<'studied' | 'all'>('studied')
  const studied = new Set(units.filter((u) => pr.unitStatus(u.id) !== 'locked').map((u) => u.id))
  const pool = problems.filter(
    (r) => (diff === 'any' || r.problem.difficulty === diff) && (scope === 'all' || studied.has(r.unit.id)),
  )
  const unseen = pool.filter((r) => !pr.solved[r.problem.id])
  const start = () => {
    const from = unseen.length ? unseen : pool
    const pick = from[Math.floor(Math.random() * from.length)]
    if (pick) nav(`/mock/${pick.problem.id}?min=${minutes}`)
  }
  return (
    <>
      <div className="head">
        <div className="eyebrow">MOCK INTERVIEW</div>
        <h1>One problem, one clock</h1>
        <p className="lede">
          A random problem you have not solved, from units you can reach. Hints and the solution stay closed until the
          time runs out or the tests pass. The pattern name is hidden too: spotting it is half the interview.
        </p>
      </div>
      <div className="card" style={{ maxWidth: 620 }}>
        <h3>Set up</h3>
        <p className="small muted">
          Talk out loud as you would with an interviewer: restate the problem, give the brute force and its cost,
          improve it, then code and test edge cases.
        </p>
        <div className="row" style={{ margin: '0.8rem 0' }}>
          <span className="small" style={{ width: 90 }}>
            Time
          </span>
          <div className="seg">
            {[20, 30, 45, 60].map((m) => (
              <button key={m} className={minutes === m ? 'on' : ''} onClick={() => setMinutes(m)}>
                {m} min
              </button>
            ))}
          </div>
        </div>
        <div className="row" style={{ margin: '0.8rem 0' }}>
          <span className="small" style={{ width: 90 }}>
            Difficulty
          </span>
          <div className="seg">
            {(['easy', 'medium', 'hard', 'any'] as const).map((d) => (
              <button key={d} className={diff === d ? 'on' : ''} onClick={() => setDiff(d)}>
                {d}
              </button>
            ))}
          </div>
        </div>
        <div className="row" style={{ margin: '0.8rem 0' }}>
          <span className="small" style={{ width: 90 }}>
            From
          </span>
          <div className="seg">
            <button className={scope === 'studied' ? 'on' : ''} onClick={() => setScope('studied')}>
              Units I can reach
            </button>
            <button className={scope === 'all' ? 'on' : ''} onClick={() => setScope('all')}>
              Everything
            </button>
          </div>
        </div>
        <p className="small muted">
          {pool.length} problems match, {unseen.length} unsolved.
        </p>
        <button className="big" onClick={start} disabled={!pool.length}>
          Start the clock
        </button>
      </div>
    </>
  )
}
