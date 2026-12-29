import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { sqlExercises } from '../content/sqlExercises'
import { schemaSummary } from '../content/sqlSeed'
import { labs } from '../content/labs'
import { CodeBlock } from '../components/Code'
import { Editor } from '../components/Editor'
import { NotesBox } from '../components/Notes'
import { useProgress } from '../store/progress'
import { format, getDb, resetDb, runSql, sameResult, type SqlResult } from '../lib/sqlEngine'

const MAX_ROWS = 200

function ResultTable({ r }: { r: SqlResult }) {
  if (r.fields.length === 0) return <p className="muted small">Statement ran. No rows returned.</p>
  return (
    <div className="table-wrap">
      <table className="result">
        <thead><tr>{r.fields.map((f, i) => <th key={i}>{f}</th>)}</tr></thead>
        <tbody>
          {r.rows.slice(0, MAX_ROWS).map((row, i) => <tr key={i}>{row.map((v, j) => <td key={j} className={v === null ? 'null' : ''}>{format(v)}</td>)}</tr>)}
        </tbody>
      </table>
      <p className="muted small">{r.rows.length} rows{r.rows.length > MAX_ROWS ? `, first ${MAX_ROWS} shown` : ''} · {r.ms.toFixed(0)} ms</p>
    </div>
  )
}

export function SqlLab() {
  const [params, setParams] = useSearchParams()
  const id = params.get('e') ?? sqlExercises[0].id
  const ex = sqlExercises.find((e) => e.id === id) ?? sqlExercises[0]
  const { state, update } = useProgress()
  const [ready, setReady] = useState<'loading' | 'ready' | string>('loading')
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<SqlResult | null>(null)
  const [error, setError] = useState('')
  const [verdict, setVerdict] = useState<{ ok: boolean; reason?: string } | null>(null)
  const [expected, setExpected] = useState<SqlResult | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)
  const [busy, setBusy] = useState(false)
  const lab = labs.find((l) => l.id === 'lab-sql')

  useEffect(() => {
    getDb().then(() => setReady('ready'), (e: Error) => setReady(e.message))
  }, [])

  useEffect(() => {
    setQuery(state.sql[ex.id]?.query ?? `-- ${ex.title}\n`)
    setResult(null); setError(''); setVerdict(null); setExpected(null); setShowHint(false); setShowSolution(false)
  }, [ex.id])

  const save = (q: string) => {
    setQuery(q)
    update((s) => ({ ...s, sql: { ...s.sql, [ex.id]: { passed: s.sql[ex.id]?.passed ?? false, query: q } } }))
  }

  const exec = async (check: boolean) => {
    setBusy(true); setError(''); setVerdict(null)
    try {
      const r = await runSql(query)
      setResult(r)
      if (check) {
        const exp = await runSql(ex.solution)
        setExpected(exp)
        const v = sameResult(r, exp, ex.ordered)
        setVerdict(v)
        if (v.ok) update((s) => ({ ...s, sql: { ...s.sql, [ex.id]: { query, passed: true } } }))
      }
    } catch (e) {
      setResult(null)
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const idx = sqlExercises.indexOf(ex)
  const go = (eid: string) => setParams({ e: eid })
  const solved = sqlExercises.filter((e) => state.sql[e.id]?.passed).length

  return (
    <div className="page wide">
      <header className="page-head">
        <div>
          <p className="muted small"><Link to="/labs">Code labs</Link></p>
          <h1>SQL lab</h1>
          <p className="muted">PostgreSQL {ready === 'ready' ? 'is running' : ready === 'loading' ? 'is starting' : 'failed to start'} in this tab (PGlite). Every query runs in a transaction that is rolled back, so the data never changes. {solved}/{sqlExercises.length} solved.</p>
        </div>
      </header>
      {ready !== 'ready' && ready !== 'loading' && <div className="banner bad">PGlite could not start: {ready}. Try a current Chrome, Edge, Firefox or Safari.</div>}
      <div className="split">
        <div className="split-left">
          <section className="card">
            <h2>Exercises</h2>
            <ol className="ex-list">
              {sqlExercises.map((e) => (
                <li key={e.id}>
                  <button className={e.id === ex.id ? 'link on' : 'link'} onClick={() => go(e.id)}>
                    {state.sql[e.id]?.passed ? '✓ ' : ''}{e.title}
                  </button>
                  <span className={`diff d-${e.difficulty}`}>{e.difficulty}</span>
                </li>
              ))}
            </ol>
          </section>
          <section className="card">
            <h2>Schema</h2>
            <CodeBlock code={schemaSummary} lang="sql" />
          </section>
          {lab && (
            <section className="card prose">
              <h2>{lab.title}</h2>
              <p>{lab.objective}</p>
              <p className="small">{lab.why}</p>
              <h3>Completion criteria</h3>
              <p>{lab.done}</p>
              <h3>Advanced challenge</h3>
              <p>{lab.advanced}</p>
            </section>
          )}
        </div>
        <div className="split-right">
          <section className="card">
            <p className="muted small">{idx + 1} of {sqlExercises.length} · {ex.topic} · {ex.ordered ? 'row order is checked' : 'row order is ignored'}</p>
            <h2>{ex.title}</h2>
            <p>{ex.prompt}</p>
            <Editor value={query} onChange={save} rows={14} label="SQL query" />
            <div className="row gap wrap">
              <button onClick={() => exec(true)} disabled={busy || ready !== 'ready'}>Check answer</button>
              <button className="ghost" onClick={() => exec(false)} disabled={busy || ready !== 'ready'}>Run only</button>
              <button className="ghost" onClick={() => setShowHint(true)}>Hint</button>
              <button className="ghost" onClick={() => setShowSolution(true)}>Solution</button>
              <button className="ghost small" onClick={async () => { setReady('loading'); await resetDb(); setReady('ready') }}>Reset database</button>
            </div>
            {showHint && <p className="hint"><strong>Hint.</strong> {ex.hint}</p>}
          </section>
          {error && <div className="banner bad mono">{error}</div>}
          {verdict && <div className={verdict.ok ? 'banner ok' : 'banner warn'}>{verdict.ok ? 'Correct. Result matches the reference query.' : verdict.reason}</div>}
          {result && <section className="card"><h3>Your result</h3><ResultTable r={result} /></section>}
          {verdict && !verdict.ok && expected && <section className="card"><h3>Expected result</h3><ResultTable r={expected} /></section>}
          {showSolution && (
            <section className="card prose">
              <h3>Reference solution</h3>
              <CodeBlock code={ex.solution} lang="sql" />
              <p>{ex.explanation}</p>
            </section>
          )}
          <div className="row between">
            {idx > 0 ? <button className="ghost" onClick={() => go(sqlExercises[idx - 1].id)}>← Previous</button> : <span />}
            {idx < sqlExercises.length - 1 && <button className="ghost" onClick={() => go(sqlExercises[idx + 1].id)}>Next →</button>}
          </div>
          <NotesBox noteKey="lab:lab-sql" />
        </div>
      </div>
    </div>
  )
}
