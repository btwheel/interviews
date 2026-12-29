import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CopyButton, Inline, ModuleLinks } from '../components/Bits'
import { CodeView, changed } from '../components/CodeView'
import { Icon } from '../components/Icon'
import type { RunResult } from '../exec'
import { useProgress } from '../progress'
import { cap, paint, sims, track } from '../track'
import type { Severity, Sim, SimIssue, SimStep } from '../types'
import { kinds, stepNames } from './Sims'
import { lang, speak, t } from '../i18n'

const Editor = lazy(() => import('../components/Editor'))

interface Comment {
  file: string
  line: number
  text: string
}
interface Result {
  score: number
  label: string
  detail: string
}
type StepProps<T extends SimStep['type']> = {
  step: Extract<SimStep, { type: T }>
  done: (r: Result) => void
  finished: boolean
}

const weight: Record<Severity, number> = { blocker: 3, major: 2, minor: 1 }
const gap = (line: number, [a, b]: [number, number]) => (line < a ? a - line : line > b ? line - b : 0)
// A comment counts for one problem only: the closest one, at most one line away.
const target = (c: Comment, spots: { file: string; lines: [number, number] }[]) =>
  spots
    .map((s, k) => ({ k, d: c.file === s.file ? gap(c.line, s.lines) : 9 }))
    .filter((x) => x.d <= 1)
    .sort((a, b) => a.d - b.d)[0]?.k

const verdictIcon = { best: 'check', ok: 'check', bad: 'x' }
type Jump = (file: string, line: number) => void
const Place = ({ file, line, jump }: { file: string; line: number; jump: Jump }) => (
  <button type="button" className="place" onClick={() => jump(file, line)}>
    {t('{file}, line {n}', { file, n: line })}
  </button>
)

function Signal({ s }: { s: NonNullable<Sim['signals']>[number] }) {
  const max = Math.max(...s.points) * 1.08 || 1
  const at = (i: number) => (i / (s.points.length - 1)) * 300
  const line = s.points
    .map((v, i) => `${i ? 'L' : 'M'}${at(i).toFixed(1)},${(80 - (v / max) * 76).toFixed(1)}`)
    .join('')
  return (
    <figure className="sig">
      <figcaption>
        <strong>{s.name}</strong>
        <span>
          {s.points.at(-1)} {s.unit}
        </span>
      </figcaption>
      <svg
        viewBox="0 0 300 82"
        preserveAspectRatio="none"
        role="img"
        aria-label={`${s.name}: ${s.points.join(', ')} ${s.unit}`}
      >
        <path className="area" d={`${line}L300,82L0,82Z`} />
        <path className="line" d={line} />
        {s.mark !== undefined && <path className="mark" d={`M${at(s.mark)},0V82`} />}
      </svg>
      <p>{s.note}</p>
    </figure>
  )
}

function Choose({ step, done, finished }: StepProps<'choose'>) {
  const [picked, setPicked] = useState<number>()
  const choose = (i: number) => {
    setPicked(i)
    const v = step.options[i].verdict
    done({ score: v === 'best' ? 1 : v === 'ok' ? 0.5 : 0, label: t('Judgement'), detail: step.options[i].text })
  }
  return (
    <div className="opts">
      {step.options.map((o, i) => (
        <button
          key={o.text}
          disabled={finished}
          onClick={() => choose(i)}
          className={finished ? `opt ${o.verdict} ${picked === i ? 'mine' : ''}` : 'opt'}
        >
          <i aria-hidden>
            {finished && (picked === i || o.verdict === 'best') ? (
              <Icon name={verdictIcon[o.verdict]} size={16} />
            ) : (
              'ABCDEF'[i]
            )}
          </i>
          <span>
            <Inline>{o.text}</Inline>
          </span>
          {finished && (
            <small>
              <b>
                {o.verdict === 'best' ? t('Best choice') : o.verdict === 'ok' ? t('Acceptable') : t('Costly')}
                {picked === i ? t(', yours') : ''}.
              </b>{' '}
              <Inline>{o.why}</Inline>
            </small>
          )}
        </button>
      ))}
    </div>
  )
}

function Fix({ step, done, finished }: StepProps<'fix'>) {
  const [code, setCode] = useState(step.starter)
  const [run, setRun] = useState<RunResult>()
  const [busy, setBusy] = useState(false)
  const [hints, setHints] = useState(0)
  const [shown, setShown] = useState(false)
  const passed = run?.results.filter((r) => r.pass).length ?? 0
  const all = passed === step.tests.length
  const execute = () => {
    setBusy(true)
    const worker = new Worker(new URL('../exec.worker.ts', import.meta.url), { type: 'module' })
    const end = (r: RunResult) => {
      clearTimeout(timer)
      worker.terminate()
      setRun(r)
      setBusy(false)
    }
    const timer = setTimeout(
      () => end({ compileError: t('Stopped after 6 seconds. Look for an endless loop.'), results: [], logs: [] }),
      6000,
    )
    worker.onmessage = (e) => end(e.data)
    worker.onerror = (e) => end({ compileError: e.message || t('The worker failed to start.'), results: [], logs: [] })
    worker.postMessage({ source: code, exports: step.exports, tests: step.tests })
  }
  const finish = () =>
    done({
      score: shown ? 0 : (passed / step.tests.length) * (1 - hints * 0.1),
      label: t('Working fix'),
      detail:
        t('{n} of {all} checks pass', { n: passed, all: step.tests.length }) +
        (hints ? t(', hints used: {n}', { n: hints }) : ''),
    })
  return (
    <div className="fix">
      <Suspense fallback={<p className="muted">{t('Loading the editor')}</p>}>
        <Editor value={step.starter} onChange={setCode} />
      </Suspense>
      <div className="actions">
        <button className="btn primary" onClick={execute} disabled={busy}>
          {busy ? t('Running') : t('Run the checks')}
        </button>
        {!finished && run && (
          <button className="btn" onClick={finish}>
            {all ? t('Submit the fix') : t('Submit as it is')}
          </button>
        )}
        {!finished && hints < step.hints.length && (
          <button className="link-btn" onClick={() => setHints(hints + 1)}>
            {t('Hint, costs 10%')}
          </button>
        )}
        {!finished && run && !all && (
          <button className="link-btn" onClick={() => setShown(true)}>
            {t('Show a solution')}
          </button>
        )}
      </div>
      <ul className="hints">
        {step.hints.slice(0, hints).map((h) => (
          <li key={h}>
            <Inline>{h}</Inline>
          </li>
        ))}
      </ul>
      <div aria-live="polite">
        {run?.compileError && (
          <p className="fail">
            <b>{t('Does not run.')}</b> {run.compileError}
          </p>
        )}
        {run && !run.compileError && (
          <p className={all ? 'tally pass' : 'tally fail'}>
            <b>{t('{n} of {all} checks pass', { n: passed, all: step.tests.length })}</b>
            <span aria-hidden>
              {run.results.map((r) => (
                <i key={r.name} className={r.pass ? 'on' : ''} />
              ))}
            </span>
          </p>
        )}
        {run && !run.compileError && (
          <ul className="tests">
            {run.results.map((r) => (
              <li key={r.name} className={r.pass ? 'pass' : 'fail'}>
                <b>
                  <Icon name={r.pass ? 'check' : 'x'} size={17} />
                  <span className="sr">{r.pass ? t('Pass') : t('Fail')}</span>
                </b>
                <span>
                  {r.name}
                  {r.error && <small>{r.error}</small>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {(shown || finished) && (
        <details className="solution" open={shown}>
          <summary>{t('Reference solution')}</summary>
          <div className="code flat">
            <CodeView code={step.solution} lang="typescript" />
          </div>
          <p>
            <Inline>{step.note}</Inline>
          </p>
        </details>
      )}
    </div>
  )
}

function Answer({ step, done, finished }: StepProps<'answer'>) {
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const [hit, setHit] = useState<number[]>([])
  return (
    <div className="say-step">
      <label className="field">
        <span>{t('Your answer')}</span>
        <textarea
          rows={5}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={open}
          placeholder={t('Write it the way you would say it')}
        />
      </label>
      {!open ? (
        <button className="btn primary" disabled={text.trim().length < 40} onClick={() => setOpen(true)}>
          {t('Compare')}
        </button>
      ) : (
        <>
          <fieldset className="checks">
            <legend>{t('Which of these did you say?')}</legend>
            {step.points.map((p, i) => (
              <label key={p}>
                <input
                  type="checkbox"
                  disabled={finished}
                  checked={hit.includes(i)}
                  onChange={() => setHit(hit.includes(i) ? hit.filter((x) => x !== i) : [...hit, i])}
                />
                <span>
                  <Inline>{p}</Inline>
                </span>
              </label>
            ))}
          </fieldset>
          <blockquote className="model">
            <Inline>{step.model}</Inline>
          </blockquote>
          {!finished && (
            <button
              className="btn primary"
              onClick={() =>
                done({
                  score: hit.length / step.points.length,
                  label: t('Explanation'),
                  detail: t('{n} of {all} points', { n: hit.length, all: step.points.length }),
                })
              }
            >
              {t('Confirm')}
            </button>
          )}
        </>
      )}
    </div>
  )
}

function Find({
  step,
  done,
  finished,
  comments,
  draftOpen,
  sent,
  send,
  jump,
}: StepProps<'find'> & { comments: Comment[]; draftOpen: boolean; sent: boolean; send: () => void; jump: Jump }) {
  const [denied, setDenied] = useState<number[]>([])
  const mine = (i: SimIssue) => comments.filter((c) => step.issues[target(c, step.issues) ?? -1] === i)
  const caught = (i: SimIssue, k: number) => mine(i).length > 0 && !denied.includes(k)
  const extra = comments.filter((c) => target(c, step.issues) === undefined)
  const total = step.issues.reduce((n, i) => n + weight[i.severity], 0)
  const got = step.issues.reduce((n, i, k) => n + (caught(i, k) ? weight[i.severity] : 0), 0)
  const count = step.issues.filter(caught).length
  if (!sent)
    return (
      <div>
        <p className="muted">
          {t('Select a line in the code to comment.')}{' '}
          {t('There is more than one thing to find, and some lines are fine.')}
        </p>
        {comments.length > 0 && (
          <ol className="drafts" aria-label={t('Your comments')}>
            {comments.map((c, i) => (
              <li key={i}>
                <Place file={c.file} line={c.line} jump={jump} />
                <p>{c.text}</p>
              </li>
            ))}
          </ol>
        )}
        <button className="btn primary" disabled={!comments.length || draftOpen} onClick={send}>
          {t('Submit the review')}
        </button>
      </div>
    )
  return (
    <div className="found">
      <p className="tally">
        <b>{t('{n} of {all} found.', { n: count, all: step.issues.length })}</b>
        <span aria-hidden>
          {step.issues.map((i, k) => (
            <i key={i.title} className={caught(i, k) ? 'on' : ''} />
          ))}
        </span>
      </p>
      <ul>
        {step.issues.map((i, k) => (
          <li key={i.title} className={caught(i, k) ? 'pass' : 'fail'}>
            <header>
              <Icon name={caught(i, k) ? 'check' : 'x'} size={18} />
              <b>{i.title}</b>
              <span className={`sev ${i.severity}`}>{t(i.severity)}</span>
            </header>
            <p className="where">
              <Place file={i.file} line={i.lines[0]} jump={jump} />
              {!caught(i, k) && <span>{t('Missed')}</span>}
            </p>
            {mine(i).map((c) => (
              <q key={c.line + c.text}>{c.text}</q>
            ))}
            <p>
              <Inline>{i.why}</Inline>
            </p>
            <p className="remedy">
              <b>{t('Fix.')}</b> <Inline>{i.fix}</Inline>
            </p>
            {mine(i).length > 0 && !finished && (
              <label className="own">
                <input
                  type="checkbox"
                  checked={!denied.includes(k)}
                  onChange={() => setDenied(denied.includes(k) ? denied.filter((x) => x !== k) : [...denied, k])}
                />{' '}
                {t('My comment named this problem')}
              </label>
            )}
          </li>
        ))}
        {extra.map((c) => {
          const known = step.clean?.[target(c, step.clean) ?? -1]
          return (
            <li key={c.file + c.line + c.text} className="extra">
              <header>
                <b>{t('Not a planted problem')}</b>
              </header>
              <p className="where">
                <Place file={c.file} line={c.line} jump={jump} />
              </p>
              <q>{c.text}</q>
              <p>
                {known ? (
                  <Inline>{known.why}</Inline>
                ) : (
                  t('Our list does not have this one. If you can prove it, it still counts in a real review.')
                )}
              </p>
            </li>
          )
        })}
      </ul>
      {!finished && (
        <button
          className="btn primary"
          onClick={() =>
            done({
              score: Math.max(0, got / total - Math.max(0, extra.length - 2) * 0.05),
              label: t('Problems found'),
              detail: t('{n} of {all}', { n: count, all: step.issues.length }),
            })
          }
        >
          {t('Continue')}
        </button>
      )}
    </div>
  )
}

const Who = ({ author, role }: { author: string; role: string }) => (
  <div className="who">
    <i aria-hidden>{author[0]}</i>
    <p>
      <b>{author}</b>
      <span>{role}</span>
    </p>
  </div>
)

function Work({ s }: { s: Sim }) {
  const [, update] = useProgress()
  const [tab, setTab] = useState(
    s.steps[0].type === 'choose' && s.signals ? 'signals' : (s.files[0]?.path ?? 'signals'),
  )
  const [results, setResults] = useState<Result[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [draft, setDraft] = useState<Comment>()
  const [left, setLeft] = useState(s.minutes * 60)
  const talk = useRef<HTMLDivElement>(null)
  const over = results.length === s.steps.length
  const [sent, setSent] = useState<number[]>([])
  const [author, role] = s.from.split(/, (.*)/)
  const finding = s.steps[results.length]?.type === 'find' && !sent.includes(results.length)
  const score = Math.round((results.reduce((n, r) => n + r.score, 0) / s.steps.length) * 100)

  useEffect(() => {
    if (over) return
    const t = setInterval(() => setLeft((v) => v - 1), 1000)
    return () => clearInterval(t)
  }, [over])
  useEffect(() => {
    if (results.length)
      talk.current?.querySelector('.turn:last-child')?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [results.length])
  useEffect(() => {
    if (over) update((p) => ({ sims: { ...p.sims, [s.id]: Math.max(score, p.sims[s.id] ?? 0) } }))
  }, [over])

  const file = s.files.find((f) => f.path === tab)
  const finds = useMemo(
    () => s.steps.flatMap((x, i) => (x.type === 'find' && sent.includes(i) ? x.issues : [])),
    [sent],
  )
  const tabs = [...s.files.map((f) => f.path), ...(s.signals ? ['signals'] : []), ...(s.logs ? ['logs'] : [])]
  const jump: Jump = (path, line) => {
    setTab(path)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const row = document.querySelector(`.desk-body [data-n="${line}"]`)
        row?.scrollIntoView({ block: 'center' })
        row?.animate([{ boxShadow: 'inset 3px 0 var(--code-ink)' }, { boxShadow: 'inset 3px 0 transparent' }], 1600)
      }),
    )
  }
  const delta = file && file.before !== undefined ? changed(file.before, file.code) : undefined
  const save = () => {
    if (draft?.text.trim()) setComments([...comments, draft])
    setDraft(undefined)
  }
  const clock = `${left < 0 ? '-' : ''}${Math.floor(Math.abs(left) / 60)}:${String(Math.abs(left) % 60).padStart(2, '0')}`

  return (
    <div
      className={s.steps[results.length]?.type === 'fix' ? 'desk coding' : 'desk'}
      style={paint(kinds[s.kind].ground)}
    >
      <header className="desk-top">
        <Link to="/sim">{t('Leave')}</Link>
        <strong>
          {s.title}
          <small>{kinds[s.kind].label}</small>
        </strong>
        <ol aria-label={t('Steps')}>
          {s.steps.map((x, i) => (
            <li
              key={i}
              aria-current={i === results.length ? 'step' : undefined}
              className={i < results.length ? 'done' : i === results.length ? 'now' : ''}
            >
              <i>{i < results.length ? <Icon name="check" size={13} /> : i + 1}</i>
              <span>{stepNames[x.type]}</span>
            </li>
          ))}
        </ol>
        <span className={left < 0 ? 'desk-clock over' : 'desk-clock'} role="timer">
          {clock}
        </span>
      </header>
      <section className="desk-files" aria-label={t('Material')}>
        <div className="desk-tabs" role="tablist">
          {tabs.map((x) => (
            <button key={x} role="tab" aria-selected={tab === x} onClick={() => setTab(x)}>
              <Icon name={x === 'signals' ? 'chart' : x === 'logs' ? 'server' : 'doc'} size={15} />
              {x === 'signals' ? t('Metrics') : x === 'logs' ? t('Logs') : x}
              {comments.some((c) => c.file === x) && <b>{comments.filter((c) => c.file === x).length}</b>}
            </button>
          ))}
        </div>
        <div className="desk-info">
          {file && (
            <>
              <span>{t('{n} lines', { n: file.code.split('\n').length })}</span>
              {delta && (
                <>
                  <span className="plus">+{delta.add}</span>
                  <span className="minus">−{delta.del}</span>
                </>
              )}
              {finding && (
                <span className="hint">
                  <Icon name="comment" size={15} />
                  {t('Select a line to comment')}
                </span>
              )}
            </>
          )}
        </div>
        <div className="desk-body">
          {file && (
            <CodeView
              key={file.path}
              code={file.code}
              before={file.before}
              lang={file.lang}
              onLine={finding ? (line) => setDraft({ file: file.path, line, text: '' }) : undefined}
              marked={(n) =>
                finds.some((i) => i.file === file.path && n >= i.lines[0] && n <= i.lines[1]) ? 'issue' : ''
              }
              below={(n) => (
                <>
                  {finds
                    .filter((i) => i.file === file.path && i.lines[1] === n)
                    .map((i) => (
                      <div key={i.title} className="note verdict">
                        <p>
                          <span className={`sev ${i.severity}`}>{t(i.severity)}</span>
                          <b>{i.title}</b>
                        </p>
                      </div>
                    ))}
                  {comments
                    .filter((c) => c.file === file.path && c.line === n)
                    .map((c, i) => (
                      <div key={i} className="note">
                        <small>{t('You')}</small>
                        <p>{c.text}</p>
                        {finding && (
                          <button onClick={() => setComments(comments.filter((x) => x !== c))}>{t('Delete')}</button>
                        )}
                      </div>
                    ))}
                  {draft?.file === file.path && draft.line === n && (
                    <form
                      className="note"
                      onSubmit={(e) => {
                        e.preventDefault()
                        save()
                      }}
                    >
                      <textarea
                        autoFocus
                        rows={3}
                        aria-label={t('Comment on line {n}', { n })}
                        placeholder={t('What goes wrong here, and what would you change?')}
                        value={draft.text}
                        onChange={(e) => setDraft({ ...draft, text: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') setDraft(undefined)
                          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) save()
                        }}
                      />
                      <div>
                        <button className="btn primary small" disabled={!draft.text.trim()}>
                          {t('Add comment')}
                        </button>
                        <button type="button" onClick={() => setDraft(undefined)}>
                          {t('Cancel')}
                        </button>
                      </div>
                    </form>
                  )}
                </>
              )}
            />
          )}
          {tab === 'signals' && (
            <div className="sigs">
              {s.signals!.map((x) => (
                <Signal key={x.name} s={x} />
              ))}
            </div>
          )}
          {tab === 'logs' && <CodeView code={s.logs!} lang="text" />}
        </div>
      </section>
      <section className="desk-talk" ref={talk} aria-label={t('Interview')}>
        <div className="turn brief">
          <Who author={author} role={role} />
          <p>
            <Inline>{s.brief}</Inline>
          </p>
        </div>
        {s.steps.slice(0, results.length + 1).map((step, i) => {
          const props = { finished: i < results.length, done: (r: Result) => setResults((all) => [...all, r]) }
          return (
            <div key={i} className="turn">
              <Who
                author={author}
                role={t('Step {n} of {all}: {step}', {
                  n: i + 1,
                  all: s.steps.length,
                  step: stepNames[step.type].toLocaleLowerCase(lang),
                })}
              />
              <p className="ask-line">
                <Inline>{step.say}</Inline>
              </p>
              {step.type === 'find' ? (
                <Find
                  step={step}
                  {...props}
                  comments={comments}
                  draftOpen={!!draft}
                  sent={sent.includes(i)}
                  send={() => setSent([...sent, i])}
                  jump={jump}
                />
              ) : step.type === 'choose' ? (
                <Choose step={step} {...props} />
              ) : step.type === 'fix' ? (
                <Fix step={step} {...props} />
              ) : (
                <Answer step={step} {...props} />
              )}
            </div>
          )
        })}
        {over && (
          <div className="turn report">
            <div className="verdict-head">
              <svg viewBox="0 0 120 120" role="img" aria-label={`${score}%`}>
                <circle cx="60" cy="60" r="52" pathLength={100} />
                <circle className="ring" cx="60" cy="60" r="52" pathLength={100} strokeDasharray={`${score} 100`} />
                <text x="60" y="62">
                  {score}
                </text>
              </svg>
              <div>
                <h2>{score >= 80 ? t('Strong signal') : score >= 55 ? t('Mixed signal') : t('Not there yet')}</h2>
                <p>
                  {left < 0
                    ? t('You went over by {time}.', { time: clock.slice(1) })
                    : t('You had {time} left.', { time: clock })}
                </p>
              </div>
            </div>
            <dl>
              {results.map((r, i) => (
                <div key={i}>
                  <dt>
                    {r.label}
                    <small>{r.detail}</small>
                  </dt>
                  <dd>
                    <i>
                      <b style={{ transform: `scaleX(${r.score})` }} />
                    </i>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="pair one">
              <div className="yes">
                <h3>{t('A strong candidate')}</h3>
                <p>
                  <Inline>{s.debrief.strong}</Inline>
                </p>
              </div>
              <div className="no">
                <h3>{t('What costs the offer')}</h3>
                <p>
                  <Inline>{s.debrief.weak}</Inline>
                </p>
              </div>
            </div>
            <h3>{t('Study next')}</h3>
            <ModuleLinks ids={s.modules} />
            <div className="actions">
              <CopyButton
                text={followUp(s, comments, results)}
                label={t('Copy for an AI interviewer')}
                className="btn"
              />
              <Link className="btn primary" to="/sim">
                {t('More simulations')}
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

const followUp = (
  s: Sim,
  comments: Comment[],
  results: Result[],
) => `Act as a senior interviewer for the role "${track.title}". I just finished this simulation. Continue the interview.

Scenario: ${s.title}. ${s.brief}

${s.files.map((f) => `File ${f.path}:\n\`\`\`${f.lang}\n${f.code}\n\`\`\``).join('\n\n')}

My review comments:
${comments.map((c) => `- ${c.file}:${c.line} ${c.text}`).join('\n') || '- none'}

My results: ${results.map((r) => `${r.label} (${r.detail})`).join('; ')}

1. Ask me two hard follow-up questions, one at a time, about the parts I missed or explained badly. Wait for each answer.
2. Then judge my reasoning. Quote my words. Name one thing that is wrong or vague.
Do not praise a vague answer. If you are not sure about a technical fact, say so.${speak}`

const stepNotes: Record<SimStep['type'], string> = {
  find: t('Read the material and comment on the lines that worry you.'),
  choose: t('Pick one way forward and see what each choice costs.'),
  fix: t('Change the code and run the checks in your browser.'),
  answer: t('Say why, then compare with a strong answer.'),
}

export function SimPage() {
  const { id } = useParams()
  const s = sims.find((x) => x.id === id)
  const [on, setOn] = useState(false)
  useEffect(() => setOn(false), [id])
  if (!s)
    return (
      <p className="lead">
        {t('This simulation does not exist.')} <Link to="/sim">{t('All simulations')}</Link>
      </p>
    )
  if (on) return <Work key={s.id} s={s} />
  const has = [
    s.files.length > 0 && t(s.files.length === 1 ? '{n} file' : '{n} files', { n: s.files.length }),
    s.signals && t('metrics'),
    s.logs && t('logs'),
  ]
    .filter(Boolean)
    .join(', ')
  return (
    <div className="lobby" style={paint(kinds[s.kind].ground)}>
      <div>
        <p className="sim-kind">
          <Icon name={kinds[s.kind].icon} />
          {kinds[s.kind].label}
        </p>
        <h1>{s.title}</h1>
        <p>{s.brief}</p>
        <dl>
          <div>
            <dt>{t('Level')}</dt>
            <dd>{cap(s.level)}</dd>
          </div>
          <div>
            <dt>{t('Time')}</dt>
            <dd>{t('{n} min', { n: s.minutes })}</dd>
          </div>
          <div>
            <dt>{t('You get')}</dt>
            <dd>{has}</dd>
          </div>
        </dl>
        <button className="btn primary" onClick={() => setOn(true)}>
          {t('Start the simulation')}
        </button>
      </div>
      <div className="agenda">
        <h2>{t('What happens')}</h2>
        <ol>
          {s.steps.map((x, i) => (
            <li key={i}>
              <i>{i + 1}</i>
              <div>
                <strong>{stepNames[x.type]}</strong>
                <p>{stepNotes[x.type]}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="agenda-with">
          <i aria-hidden>{s.from[0]}</i>
          <span>{t('You work with {who}', { who: s.from })}</span>
        </p>
      </div>
    </div>
  )
}
