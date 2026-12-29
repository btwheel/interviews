import { Link, useParams } from 'react-router-dom'
import { tickets } from '../content/tickets'
import { nodeById } from '../content/roadmap'
import { CodeBlock } from '../components/Code'
import { Markdown } from '../components/Markdown'
import { BookmarkButton, NotesBox } from '../components/Notes'
import { useProgress } from '../store/progress'
import type { Ticket } from '../types'

const MIN_ANSWER = 40

function Signal({ s }: { s: NonNullable<Ticket['signals']>[number] }) {
  const w = 320
  const h = 80
  const max = Math.max(...s.points)
  const min = Math.min(0, ...s.points)
  const span = max - min || 1
  const x = (i: number) => (i / Math.max(s.points.length - 1, 1)) * w
  const y = (v: number) => h - ((v - min) / span) * (h - 8) - 4
  const d = s.points.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  return (
    <figure className="signal">
      <figcaption><strong>{s.name}</strong> <span className="muted small">({s.unit}) min {Math.min(...s.points)} · max {max}</span></figcaption>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${s.name}: ${s.points.join(', ')} ${s.unit}`}>
        <path d={d} fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      <p className="muted small">{s.note}</p>
    </figure>
  )
}

export function TicketPage() {
  const { id = '' } = useParams()
  const t = tickets.find((x) => x.id === id)
  const { state, update } = useProgress()
  if (!t) return <div className="page"><h1>Not found</h1><Link to="/simulator">Work simulator</Link></div>
  const p = state.tickets[id] ?? { answers: {}, revealed: {}, done: false }
  const setT = (patch: Partial<typeof p>) => update((s) => ({ ...s, tickets: { ...s.tickets, [id]: { ...(s.tickets[id] ?? { answers: {}, revealed: {}, done: false }), ...patch } } }))
  const base = t.kind === 'challenge' ? '/design' : '/simulator'
  const revealedAll = t.steps.every((_, i) => p.revealed[i])

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="muted small"><Link to={base}>{t.kind === 'challenge' ? 'Design challenges' : 'Work simulator'}</Link></p>
          <h1>{t.title}</h1>
          <p className="row gap wrap">
            <span className={`kind kind-${t.kind}`}>{t.kind}</span>
            {p.done && <span className="status st-completed">Done</span>}
            <BookmarkButton path={`${base}/${id}`} label={t.title} />
          </p>
          <p className="banner info small">{t.label}</p>
        </div>
      </header>
      <section className="card prose">
        <h2>Context</h2>
        <Markdown>{t.context}</Markdown>
        <h3>Requirements</h3>
        <ul>{t.requirements.map((r) => <li key={r}>{r}</li>)}</ul>
        <h3>Acceptance criteria</h3>
        <ul>{t.acceptance.map((r) => <li key={r}>{r}</li>)}</ul>
      </section>
      {t.signals && t.signals.length > 0 && (
        <section className="card">
          <h2>Signals</h2>
          <div className="signals">{t.signals.map((s) => <Signal key={s.name} s={s} />)}</div>
        </section>
      )}
      {t.logs && <section className="card"><h2>Logs</h2><CodeBlock code={t.logs} lang="text" /></section>}
      {t.files.length > 0 && (
        <section className="card">
          <h2>Files</h2>
          {t.files.map((f) => <CodeBlock key={f.path} code={f.code} lang={f.lang} title={f.path} />)}
        </section>
      )}
      <section className="card">
        <h2>Work through it</h2>
        <p className="muted small">Write your own answer first. The reference unlocks after at least {MIN_ANSWER} characters.</p>
        <ol className="steps">
          {t.steps.map((s, i) => {
            const a = p.answers[i] ?? ''
            return (
              <li key={i} className="step">
                <h3>{s.title}</h3>
                <div className="prose"><Markdown>{s.prompt}</Markdown></div>
                <textarea rows={5} value={a} aria-label={`Answer for ${s.title}`} onChange={(e) => setT({ answers: { ...p.answers, [i]: e.target.value } })} />
                {p.revealed[i] ? (
                  <div className="reference prose"><p className="muted small">Reference answer</p><Markdown>{s.reference}</Markdown></div>
                ) : (
                  <button className="ghost" disabled={a.trim().length < MIN_ANSWER} onClick={() => setT({ revealed: { ...p.revealed, [i]: true } })}>Compare with reference</button>
                )}
              </li>
            )
          })}
        </ol>
      </section>
      <div className="grid3">
        <section className="card"><h3>Code review checklist</h3><ul className="small">{t.review.map((r) => <li key={r}>{r}</li>)}</ul></section>
        <section className="card"><h3>Deployment</h3><ul className="small">{t.deploy.map((r) => <li key={r}>{r}</li>)}</ul></section>
        <section className="card"><h3>Monitoring after release</h3><ul className="small">{t.monitoring.map((r) => <li key={r}>{r}</li>)}</ul></section>
      </div>
      <section className="card">
        <label className="check">
          <input type="checkbox" checked={p.done} disabled={!revealedAll} onChange={(e) => setT({ done: e.target.checked })} />
          <span>{revealedAll ? 'Mark as done' : 'Answer and compare every step to finish'}</span>
        </label>
        {t.roadmap.length > 0 && (
          <p className="small muted">Modules: {t.roadmap.map((r, i) => <span key={r}>{i > 0 && ', '}<Link to={`/lessons/${r}`}>{nodeById[r]?.title ?? r}</Link></span>)}</p>
        )}
      </section>
      <NotesBox noteKey={`ticket:${id}`} />
    </div>
  )
}
