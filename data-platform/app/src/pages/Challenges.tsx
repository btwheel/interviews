import { useState } from 'react'
import { Link } from 'react-router-dom'
import { challenges, externalExercises } from '../content/challenges'
import { useProgress } from '../store/progress'

export function ChallengesPage() {
  const { state } = useProgress()
  const [level, setLevel] = useState<'all' | 'easy' | 'medium' | 'hard'>('all')
  const list = challenges.filter((c) => level === 'all' || c.difficulty === level)
  const solved = challenges.filter((c) => state.challenges[c.id]?.passed).length
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Algorithm challenges</h1>
          <p className="muted">
            {challenges.length} TypeScript problems picked for data platform interviews: hash maps, sorting, intervals, sliding windows, heaps, graphs and stream-shaped data.
            Your code runs in a Web Worker in this tab against the listed tests, with a time limit. {solved} solved.
          </p>
        </div>
        <div className="seg" role="group" aria-label="Difficulty">
          {(['all', 'easy', 'medium', 'hard'] as const).map((l) => (
            <button key={l} className={level === l ? 'on' : ''} onClick={() => setLevel(l)}>{l}</button>
          ))}
        </div>
      </header>
      <section className="card">
        <ul className="list">
          {list.map((c) => (
            <li key={c.id} className="lesson-row">
              <span className={`diff d-${c.difficulty}`}>{c.difficulty}</span>
              <div className="grow">
                <Link to={`/challenges/${c.id}`}><strong>{c.title}</strong></Link>
                <div className="muted small">{c.algorithm} · {c.topic}</div>
              </div>
              <span className={state.challenges[c.id]?.passed ? 'status st-completed' : state.challenges[c.id] ? 'status st-in-progress' : 'status st-available'}>
                {state.challenges[c.id]?.passed ? 'Solved' : state.challenges[c.id] ? `${state.challenges[c.id].attempts} runs` : 'Open'}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2>External practice</h2>
        <p className="muted small">Run on the provider's own judge. Links open the exact problem.</p>
        <table className="tech-table">
          <thead><tr><th>Site</th><th>Problem</th><th>What it trains</th></tr></thead>
          <tbody>
            {externalExercises.map((e) => (
              <tr key={e.url}>
                <td className="nowrap">{e.site}</td>
                <td><a href={e.url} target="_blank" rel="noreferrer">{e.title}</a></td>
                <td className="small">{e.learn}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
