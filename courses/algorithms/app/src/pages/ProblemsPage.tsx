import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { problems, units } from '../content'
import { useProgress } from '../store/progress'
import { Icon } from '../components/Icons'
import { listName } from './UnitPage'
import type { Difficulty, ListTag } from '../types'

export function ProblemsPage() {
  const pr = useProgress()
  const [q, setQ] = useState('')
  const [unit, setUnit] = useState('')
  const [diff, setDiff] = useState<Difficulty | ''>('')
  const [list, setList] = useState<ListTag | ''>('')
  const [state, setState] = useState<'' | 'todo' | 'solved'>('')
  const rows = useMemo(
    () =>
      problems.filter(({ problem: p, unit: u }) => {
        const t = `${p.title} ${p.pattern} ${u.title}`.toLowerCase()
        return (
          (!q || t.includes(q.toLowerCase())) &&
          (!unit || u.id === unit) &&
          (!diff || p.difficulty === diff) &&
          (!list || p.lists?.includes(list)) &&
          (!state || (state === 'solved') === !!pr.solved[p.id])
        )
      }),
    [q, unit, diff, list, state, pr.solved],
  )
  const by = (d: Difficulty) => problems.filter((r) => r.problem.difficulty === d)
  return (
    <>
      <div className="head">
        <div className="eyebrow">ALL PROBLEMS · {problems.length} RUNNABLE</div>
        <h1>Every runnable problem</h1>
        <p className="lede">
          Each one has tests, progressive hints and a reference answer in JavaScript and Python. Filter by unit,
          difficulty or interview list.
        </p>
        <div className="row small" style={{ marginTop: '0.8rem' }}>
          {(['easy', 'medium', 'hard'] as const).map((d) => (
            <span key={d} className={`chip ${d}`}>
              {by(d).filter((r) => pr.solved[r.problem.id]).length}/{by(d).length} {d}
            </span>
          ))}
        </div>
      </div>
      <div className="filters">
        <input placeholder="Filter by name or pattern" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={unit} onChange={(e) => setUnit(e.target.value)}>
          <option value="">All units</option>
          {units.map((u) => (
            <option key={u.id} value={u.id}>
              {u.title}
            </option>
          ))}
        </select>
        <select value={diff} onChange={(e) => setDiff(e.target.value as Difficulty | '')}>
          <option value="">Any difficulty</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <select value={list} onChange={(e) => setList(e.target.value as ListTag | '')}>
          <option value="">Any list</option>
          {Object.entries(listName).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <select value={state} onChange={(e) => setState(e.target.value as '' | 'todo' | 'solved')}>
          <option value="">Solved or not</option>
          <option value="todo">To do</option>
          <option value="solved">Solved</option>
        </select>
      </div>
      <p className="small muted">{rows.length} shown</p>
      <div className="list-box">
        {rows.map(({ problem: p, unit: u }) => (
          <Link key={p.id} to={`/problems/${p.id}`} className="prob-row">
            <span className={pr.solved[p.id] ? 'tick on' : 'tick'}>
              {pr.solved[p.id] && <Icon name="check" size={12} />}
            </span>
            <span>
              <b>{p.title}</b>
              <span className="sub">
                {u.title} · {p.pattern}
                {p.lists?.length ? ' · ' + p.lists.map((l) => listName[l]).join(', ') : ''}
              </span>
            </span>
            <span className={`chip ${p.difficulty}`}>{p.difficulty}</span>
            <span className="small muted">{p.source.site}</span>
          </Link>
        ))}
      </div>
    </>
  )
}
