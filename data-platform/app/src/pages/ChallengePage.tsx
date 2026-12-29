import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { challenges } from '../content/challenges'
import { nodeById } from '../content/roadmap'
import { CodeBlock } from '../components/Code'
import { Editor } from '../components/Editor'
import { Markdown } from '../components/Markdown'
import { BookmarkButton, NotesBox } from '../components/Notes'
import { useProgress } from '../store/progress'
import { runInWorker, TIME_LIMIT_MS } from '../lib/runner'
import type { RunResponse } from '../lib/runner.worker'

const show = (v: unknown) => JSON.stringify(v)

export function ChallengePage() {
  const { id = '' } = useParams()
  const c = challenges.find((x) => x.id === id)
  const { state, update } = useProgress()
  const saved = state.challenges[id]
  const [code, setCode] = useState(saved?.code ?? c?.starter ?? '')
  const [running, setRunning] = useState(false)
  const [out, setOut] = useState<RunResponse | null>(null)
  const [hints, setHints] = useState(0)
  const [showSolution, setShowSolution] = useState(false)

  if (!c) return <div className="page"><h1>Challenge not found</h1><Link to="/challenges">All challenges</Link></div>

  const idx = challenges.indexOf(c)
  const next = challenges[idx + 1]

  const run = async () => {
    setRunning(true)
    const res = await runInWorker({ code, fn: c.fn, tests: c.tests, unordered: c.unordered })
    setOut(res)
    setRunning(false)
    const passed = !res.compileError && res.results.length > 0 && res.results.every((r) => r.pass)
    update((s) => {
      const prev = s.challenges[id]
      return { ...s, challenges: { ...s.challenges, [id]: { code, attempts: (prev?.attempts ?? 0) + 1, passed: prev?.passed || passed } } }
    })
  }

  const save = (v: string) => {
    setCode(v)
    update((s) => ({ ...s, challenges: { ...s.challenges, [id]: { ...(s.challenges[id] ?? { attempts: 0, passed: false }), code: v } } }))
  }

  const passCount = out?.results.filter((r) => r.pass).length ?? 0

  return (
    <div className="page wide">
      <header className="page-head">
        <div>
          <p className="muted small"><Link to="/challenges">Algorithm challenges</Link> · {c.topic}</p>
          <h1>{c.title}</h1>
          <p className="row gap wrap">
            <span className={`diff d-${c.difficulty}`}>{c.difficulty}</span>
            <span className="chip">{c.algorithm}</span>
            {saved?.passed && <span className="status st-completed">Solved</span>}
            <BookmarkButton path={`/challenges/${id}`} label={`Challenge: ${c.title}`} />
          </p>
        </div>
      </header>
      <div className="split">
        <div className="split-left">
          <section className="card prose">
            <Markdown>{c.statement}</Markdown>
            <h3>Examples</h3>
            <CodeBlock code={c.examples} lang="ts" />
            <h3>Edge cases to handle</h3>
            <ul>{c.edgeCases.map((e) => <li key={e}>{e}</li>)}</ul>
            <h3>Target complexity</h3>
            <p>{c.complexity}</p>
            <h3>Why this problem</h3>
            <p>{c.why}</p>
            {nodeById[c.roadmap] && <p className="small muted">Module: <Link to={`/lessons/${c.roadmap}`}>{nodeById[c.roadmap].title}</Link></p>}
          </section>
          <section className="card">
            <h2>Hints</h2>
            {c.hints.slice(0, hints).map((h, i) => <p key={i} className="hint"><strong>Hint {i + 1}.</strong> {h}</p>)}
            {hints < c.hints.length && <button className="ghost" onClick={() => setHints(hints + 1)}>Show hint {hints + 1} of {c.hints.length}</button>}
          </section>
        </div>
        <div className="split-right">
          <section className="card">
            <div className="row between">
              <h2>Your solution (TypeScript)</h2>
              <button className="ghost small" onClick={() => save(c.starter)}>Reset</button>
            </div>
            <Editor value={code} onChange={save} rows={20} label="Solution code" />
            <div className="row gap">
              <button onClick={run} disabled={running}>{running ? 'Running…' : `Run ${c.tests.length} tests`}</button>
              <span className="muted small">Runs in a Web Worker, {TIME_LIMIT_MS / 1000} s limit. console.log output is shown below.</span>
            </div>
          </section>
          {out && (
            <section className="card" aria-live="polite">
              {out.compileError ? (
                <div className="banner bad">{out.compileError}</div>
              ) : (
                <div className={passCount === out.results.length ? 'banner ok' : 'banner warn'}>{passCount}/{out.results.length} tests passed</div>
              )}
              <ul className="tests">
                {out.results.map((r, i) => (
                  <li key={i} className={r.pass ? 'pass' : 'fail'}>
                    <span>{r.pass ? '✓' : '✗'} Test {i + 1}{r.note ? `: ${r.note}` : ''}</span>
                    {!r.pass && (
                      <div className="small mono">
                        <div>input: {show(r.args).slice(0, 300)}</div>
                        <div>expected: {show(r.expected).slice(0, 300)}</div>
                        <div>{r.error ? `error: ${r.error}` : `got: ${show(r.actual)?.slice(0, 300)}`}</div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              {out.logs.length > 0 && <CodeBlock code={out.logs.join('\n')} lang="text" title="console" />}
            </section>
          )}
          <section className="card">
            <h2>Reference solution</h2>
            {!showSolution ? (
              <button className="ghost" onClick={() => setShowSolution(true)}>{saved?.passed ? 'Show solution' : 'Show solution (try the hints first)'}</button>
            ) : (
              <>
                <CodeBlock code={c.solution} lang="ts" />
                <div className="prose"><Markdown>{c.explanation}</Markdown></div>
                <h3>Other approaches</h3>
                <div className="prose"><Markdown>{c.alternatives}</Markdown></div>
              </>
            )}
          </section>
          <NotesBox noteKey={`challenge:${id}`} />
          {next && <p><Link to={`/challenges/${next.id}`}>Next: {next.title} →</Link></p>}
        </div>
      </div>
    </div>
  )
}
