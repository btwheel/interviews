import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { problemById } from '../content'
import { useProgress } from '../store/progress'
import { CodeEditor } from '../components/CodeEditor'
import { CodeBlock } from '../components/Code'
import { Markdown } from '../components/Markdown'
import { Icon } from '../components/Icons'
import { starter, type RunResponse } from '../lib/harness'
import { run, warmPython } from '../lib/runner'
import { sourceUrl } from '../lib/urls'
import { listName } from './UnitPage'
import type { Lang, Problem } from '../types'

const show = (v: unknown) => JSON.stringify(v) ?? 'undefined'
const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const LANGS: { id: Lang; label: string }[] = [
  { id: 'ts', label: 'TypeScript' },
  { id: 'js', label: 'JavaScript' },
  { id: 'py', label: 'Python' },
]

function argLine(p: Problem, args: unknown[]) {
  if (p.kind === 'class') return `${show(args[0])}\n${show(args[1])}`
  return args.map((a, i) => `${p.params[i]?.name ?? `arg${i}`} = ${show(a)}`).join('\n')
}

export function ProblemPage({ mock = false }: { mock?: boolean }) {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const ref = problemById[id]
  if (!ref)
    return (
      <div className="page">
        <div className="head">
          <h1>Problem not found</h1>
          <p className="lede">
            <Link to="/problems">All problems</Link>
          </p>
        </div>
      </div>
    )
  return (
    <Workbench
      key={id + (mock ? 'm' : '') + (params.get('fresh') ?? '')}
      id={id}
      mock={mock}
      minutes={Number(params.get('min') ?? 45)}
      fresh={params.get('fresh') === '1'}
    />
  )
}

function Workbench({ id, mock, minutes, fresh }: { id: string; mock: boolean; minutes: number; fresh: boolean }) {
  const { problem: p, unit, index } = problemById[id]
  const pr = useProgress()
  const nav = useNavigate()
  const [lang, setLangState] = useState<Lang>(pr.lang)
  const codeKey = `${p.id}:${lang}`
  const [code, setCode] = useState(() =>
    fresh || mock ? starter(p, pr.lang) : (pr.code[`${p.id}:${pr.lang}`] ?? starter(p, pr.lang)),
  )
  const [tab, setTab] = useState<'problem' | 'hints' | 'solution' | 'notes'>('problem')
  const [hints, setHints] = useState(0)
  const [solLang, setSolLang] = useState<'js' | 'py'>(pr.lang === 'py' ? 'py' : 'js')
  const [showSol, setShowSol] = useState(false)
  const [res, setRes] = useState<RunResponse | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [ended, setEnded] = useState(false)
  const solved = !!pr.solved[p.id]
  const locked = mock && !ended

  useEffect(() => {
    if (lang === 'py') warmPython()
  }, [lang])
  useEffect(() => {
    if (ended) return
    const t = setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(t)
  }, [ended])
  useEffect(() => {
    if (mock && elapsed >= minutes * 60) setEnded(true)
  }, [mock, elapsed, minutes])

  const changeCode = (v: string) => {
    setCode(v)
    if (!mock) pr.saveCode(codeKey, v)
  }
  const switchLang = (l: Lang) => {
    if (l === lang) return
    setLangState(l)
    pr.setLang(l)
    setCode(mock || fresh ? starter(p, l) : (pr.code[`${p.id}:${l}`] ?? starter(p, l)))
    setRes(null)
  }

  const doRun = useCallback(async () => {
    if (busy) return
    setBusy('Running…')
    const r = await run(p, code, lang, setBusy)
    setBusy(null)
    setRes(r)
    const ok = !r.compileError && r.results.length > 0 && r.results.every((x) => x.pass)
    if (ok) {
      if (solved) pr.markReviewed(p.id)
      else pr.markSolved(p.id, lang, hints)
      if (mock) setEnded(true)
    } else pr.markAttempt(p.id)
  }, [busy, p, code, lang, solved, hints, mock, pr])

  const passed = res && !res.compileError ? res.results.filter((r) => r.pass).length : 0
  const allPass = res && !res.compileError && passed === res.results.length && passed > 0
  const nextInUnit = unit.problems[index + 1]
  const examples = useMemo(() => p.tests.slice(0, 2), [p])
  const url = sourceUrl(p)
  const remaining = minutes * 60 - elapsed

  return (
    <div className="workbench">
      <section className="wb-left">
        <div className="row small" style={{ marginBottom: '0.6rem' }}>
          <Link to={`/units/${unit.id}?tab=problems`}>← {unit.title}</Link>
          <span className="grow" />
          {mock ? (
            <span className={`timer ${remaining < 300 ? 'late' : ''}`}>
              {ended ? 'Time stopped' : fmtTime(Math.max(0, remaining))}
            </span>
          ) : (
            <span className="timer muted" title="Time on this problem">
              {fmtTime(elapsed)}
            </span>
          )}
        </div>
        <h1 style={{ fontSize: '1.45rem' }}>{p.title}</h1>
        <div className="chips" style={{ marginBottom: '1rem' }}>
          <span className={`chip ${p.difficulty}`}>{p.difficulty}</span>
          {solved && <span className="chip">Solved ✓</span>}
          {(p.lists ?? []).map((l) => (
            <span key={l} className="chip list">
              {listName[l]}
            </span>
          ))}
          {url && (
            <a className="chip" href={url} target="_blank" rel="noreferrer">
              {p.source.site} ↗
            </a>
          )}
        </div>
        <div className="tabs">
          {(['problem', 'hints', 'solution', 'notes'] as const).map((t) => (
            <button
              key={t}
              className={tab === t ? 'on' : ''}
              onClick={() => setTab(t)}
              disabled={locked && (t === 'hints' || t === 'solution')}
            >
              {t[0].toUpperCase() + t.slice(1)}
              {t === 'hints' && (
                <span className="count">
                  {hints}/{p.hints.length}
                </span>
              )}
            </button>
          ))}
        </div>
        {tab === 'problem' && (
          <>
            <Markdown>{p.statement}</Markdown>
            <h3 style={{ marginTop: '1.2rem' }}>Examples from the tests</h3>
            {examples.map((t, i) => (
              <CodeBlock key={i} lang="text" code={`${argLine(p, t.args)}\n→ ${show(t.expected)}`} />
            ))}
            {p.compare && p.compare !== 'exact' && (
              <p className="small muted">
                {p.compare === 'float'
                  ? 'Answers within 1e-5 are accepted.'
                  : p.compare === 'custom'
                    ? 'Any valid answer is accepted; a checker verifies it.'
                    : 'Order of the answer does not matter.'}
              </p>
            )}
            {p.inPlace !== undefined && (
              <p className="small muted">
                Modify <code>{p.params[p.inPlace].name}</code> in place; the return value is ignored.
              </p>
            )}
            {!locked && (
              <details>
                <summary>Pattern</summary>
                <p>
                  {p.pattern} · target complexity <span className="mono">{p.complexity.time}</span> time,{' '}
                  <span className="mono">{p.complexity.space}</span> space
                </p>
              </details>
            )}
          </>
        )}
        {tab === 'hints' && (
          <>
            {p.hints.slice(0, hints).map((h, i) => (
              <div key={i} className="hint">
                <b>Hint {i + 1}.</b> <Markdown className="">{h}</Markdown>
              </div>
            ))}
            {hints < p.hints.length ? (
              <button className="ghost" onClick={() => setHints((h) => h + 1)}>
                Show hint {hints + 1}
              </button>
            ) : (
              <p className="muted small">No more hints. The solution tab explains the full approach.</p>
            )}
          </>
        )}
        {tab === 'solution' &&
          (!showSol && !solved ? (
            <div className="banner info">
              <span className="grow">
                Try for 20 to 30 minutes and use the hints first. Reading the answer too early is the most common way to
                stall.
              </span>
              <button className="ghost small" onClick={() => setShowSol(true)}>
                Show anyway
              </button>
            </div>
          ) : (
            <>
              <div className="row">
                <div className="seg">
                  <button className={solLang === 'js' ? 'on' : ''} onClick={() => setSolLang('js')}>
                    JavaScript
                  </button>
                  <button className={solLang === 'py' ? 'on' : ''} onClick={() => setSolLang('py')}>
                    Python
                  </button>
                </div>
                <span className="small muted">
                  Time <span className="mono">{p.complexity.time}</span> · space{' '}
                  <span className="mono">{p.complexity.space}</span>
                </span>
              </div>
              <CodeBlock code={p.solution[solLang]} lang={solLang} />
              <Markdown>{p.explanation}</Markdown>
              <button className="ghost small" onClick={() => changeCode(lang === 'py' ? p.solution.py : p.solution.js)}>
                Load into editor
              </button>
            </>
          ))}
        {tab === 'notes' && (
          <>
            <p className="small muted">
              What tripped you up, the key insight, a mistake to avoid next time. Saved in this browser.
            </p>
            <textarea
              rows={10}
              value={pr.notes[p.id] ?? ''}
              onChange={(e) => pr.saveNote(p.id, e.target.value)}
              placeholder="My notes"
            />
          </>
        )}
      </section>

      <section className="wb-right">
        <div className="wb-bar">
          <div className="seg">
            {LANGS.map((l) => (
              <button key={l.id} className={lang === l.id ? 'on' : ''} onClick={() => switchLang(l.id)}>
                {l.label}
              </button>
            ))}
          </div>
          <button
            className="ghost small"
            onClick={() => {
              if (confirm('Replace your code with the empty starter?')) changeCode(starter(p, lang))
            }}
          >
            Reset
          </button>
          <span className="grow" />
          <span className="kbd">⌘↵</span>
          <button onClick={doRun} disabled={!!busy}>
            <Icon name="play" size={14} />
            {busy ?? 'Run tests'}
          </button>
        </div>
        <CodeEditor value={code} onChange={changeCode} lang={lang} onRun={doRun} />
        <div className="results" aria-live="polite">
          {!res && !busy && (
            <p className="small muted" style={{ margin: 0 }}>
              Run executes your code against {p.tests.length} tests
              {lang === 'py' ? ' with Python (Pyodide, loaded once)' : ''}. <code>console.log</code>
              {lang === 'py' ? ' / print' : ''} output appears here.
            </p>
          )}
          {res?.compileError && <div className="err">{res.compileError}</div>}
          {res && !res.compileError && (
            <>
              <div className="row">
                <span className={`verdict ${allPass ? 'pass' : 'fail'}`}>
                  {allPass ? 'All tests pass' : `${passed}/${res.results.length} tests pass`}
                </span>
                <span className="small muted">{res.results.reduce((n, r) => n + r.ms, 0).toFixed(1)} ms</span>
                <span className="grow" />
                {allPass && mock && (
                  <Link className="button small" to="/mock">
                    Finish mock
                  </Link>
                )}
                {allPass && !mock && nextInUnit && (
                  <button className="small" onClick={() => nav(`/problems/${nextInUnit.id}`)}>
                    Next: {nextInUnit.title}
                  </button>
                )}
                {allPass && !mock && !nextInUnit && (
                  <Link className="button small" to={`/units/${unit.id}?tab=quiz`}>
                    Take the unit quiz
                  </Link>
                )}
              </div>
              {res.results.map((r, i) => (
                <details
                  key={i}
                  className={`result ${r.pass ? 'pass' : 'fail'}`}
                  open={!r.pass && res.results.findIndex((x) => !x.pass) === i}
                >
                  <summary>
                    <b>{r.pass ? '✓' : '✗'}</b> Test {i + 1}
                    {r.note ? <span className="muted"> · {r.note}</span> : null}
                    <span className="grow" />
                    <span className="muted mono small">{r.ms.toFixed(2)} ms</span>
                  </summary>
                  <pre>{`${argLine(p, r.args)}\nexpected ${show(r.expected)}\n${r.error ? `error    ${r.error}` : `got      ${show(r.actual)}`}`}</pre>
                </details>
              ))}
            </>
          )}
          {res && res.logs.length > 0 && (
            <>
              <h4 className="small" style={{ margin: '0.8rem 0 0.3rem' }}>
                Output
              </h4>
              <div className="logs">{res.logs.join('\n')}</div>
            </>
          )}
          {mock && ended && !allPass && (
            <div className="banner" style={{ marginTop: '0.8rem' }}>
              <span className="grow">
                Time is up. Hints and the solution are now open. Compare your approach before the next mock.
              </span>
              <Link className="button small ghost" to="/mock">
                Back to mock
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
