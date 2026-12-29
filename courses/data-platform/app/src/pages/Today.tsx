import { type CSSProperties, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { milestones, taskKey, type Milestone, type PlanTask } from '../content/plan'
import { nodeById } from '../content/roadmap'
import { challengeById } from '../content/challenges'
import { sqlExercises } from '../content/sqlExercises'
import { labs } from '../content/labs'
import { tickets } from '../content/tickets'
import { areas, allItems } from '../content/interview'
import { useProgress, lessonProgress, type ProgressState } from '../store/progress'
import { isCompleted, bestScore, threshold } from '../lib/mastery'

type Look = 'read' | 'sql' | 'code' | 'lab' | 'ticket' | 'incident' | 'design' | 'interview' | 'mock' | 'review'

const looks: Record<Look, { label: string; hint: string; icon: ReactNode }> = {
  read: { label: 'Read', hint: 'Lesson with a knowledge check', icon: <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z" /> },
  sql: { label: 'SQL', hint: 'Query that runs in the browser', icon: <><ellipse cx="12" cy="6" rx="7" ry="2.5" /><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" /></> },
  code: { label: 'Code', hint: 'Algorithm challenge with tests', icon: <path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" /> },
  lab: { label: 'Lab', hint: 'Hands-on, runs on your machine', icon: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="m7 9 3 3-3 3M12.5 15H17" /></> },
  ticket: { label: 'Ticket', hint: 'Work task with a reference answer', icon: <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4zM10 5v12" /> },
  incident: { label: 'Incident', hint: 'Debug a production failure', icon: <path d="M12 3 2.5 19.5h19zM12 9.5v4.5M12 17h.01" /> },
  design: { label: 'Design', hint: 'Design challenge', icon: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><path d="M10 6.5h4.5a2 2 0 0 1 2 2V14" /></> },
  interview: { label: 'Interview', hint: 'Answer out loud, then score yourself', icon: <path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8.5 9.5h7M8.5 12.5h4" /> },
  mock: { label: 'Mock', hint: 'Timed mock interview', icon: <><circle cx="12" cy="13" r="7.5" /><path d="M12 9v4l2.5 2M9.5 3h5" /></> },
  review: { label: 'Review', hint: 'Retest weak spots', icon: <path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4" /> },
}

interface Row {
  key: string
  task: PlanTask
  look: Look
  title: string
  href: string
  auto: boolean
  detail: string
}

function resolve(m: Milestone, t: PlanTask, s: ProgressState): Row {
  const key = taskKey(m, t)
  switch (t.kind) {
    case 'lesson': {
      const n = nodeById[t.ref]
      const p = lessonProgress(s, t.ref)
      const detail = [p.read ? 'read' : 'not read', `quiz ${bestScore(s, t.ref)}% of ${threshold(n)}%`, p.taskDone ? 'task done' : 'task open'].join(' · ')
      return { key, task: t, look: 'read', title: n.title, href: `/lessons/${t.ref}`, auto: isCompleted(s, n), detail }
    }
    case 'sql': {
      const e = sqlExercises.find((x) => x.id === t.ref)!
      return { key, task: t, look: 'sql', title: e.title, href: `/labs/sql?e=${t.ref}`, auto: !!s.sql[t.ref]?.passed, detail: `${e.topic} · ${e.difficulty}` }
    }
    case 'challenge': {
      const c = challengeById[t.ref]
      return { key, task: t, look: 'code', title: c.title, href: `/challenges/${t.ref}`, auto: !!s.challenges[t.ref]?.passed, detail: `${c.difficulty} · ${c.algorithm}` }
    }
    case 'lab': {
      const l = labs.find((x) => x.id === t.ref)!
      return { key, task: t, look: 'lab', title: l.title, href: `/labs/${t.ref}`, auto: !!s.labs[t.ref]?.done, detail: 'Runs on your machine' }
    }
    case 'ticket': {
      const k = tickets.find((x) => x.id === t.ref)!
      const look: Look = k.kind === 'incident' ? 'incident' : k.kind === 'challenge' ? 'design' : 'ticket'
      return { key, task: t, look, title: k.title, href: `/${k.kind === 'challenge' ? 'design' : 'simulator'}/${t.ref}`, auto: !!s.tickets[t.ref]?.done, detail: looks[look].hint }
    }
    case 'interview': {
      const a = areas.find((x) => x.id === t.ref)!
      const ids = new Set(allItems.filter((i) => i.area === t.ref).map((i) => i.q.id))
      const answered = s.interviews.filter((r) => ids.has(r.questionId)).length
      return { key, task: t, look: 'interview', title: a.label, href: `/interview?area=${t.ref}`, auto: answered >= 2, detail: `${t.note} · ${answered} answered` }
    }
    case 'mock': {
      const title = t.ref === 'checkpoint' ? 'Checkpoint mock interview' : 'Full mock interview'
      return { key, task: t, look: 'mock', title, href: `/interview?mock=${t.ref}`, auto: false, detail: t.note ?? '' }
    }
    case 'revision': {
      const open = s.revision.filter((r) => !r.done).length
      return { key, task: t, look: 'review', title: 'Clear the revision queue', href: '/progress', auto: open === 0 && s.revision.length > 0, detail: open ? `${open} open item${open > 1 ? 's' : ''}` : 'Nothing queued yet' }
    }
  }
}

const isDone = (r: Row, s: ProgressState) => r.auto || !!s.checks[r.key]

function hours(min: number) {
  const h = Math.floor(min / 60)
  const m = min % 60
  return h ? `${h} h${m ? ` ${m}` : ''}` : `${m} min`
}

function stats(m: Milestone, s: ProgressState) {
  const rows = m.tasks.map((t) => resolve(m, t, s))
  const done = rows.filter((r) => isDone(r, s)).length
  return { rows, done, total: rows.length, complete: done === rows.length }
}

const label = (m: Milestone) => (m.optional ? 'Extra' : `Milestone ${milestones.indexOf(m) + 1}`)
const short = (m: Milestone) => (m.optional ? 'Extra' : `M${milestones.indexOf(m) + 1}`)

const groups: { title: string; hint: string; kinds: PlanTask['kind'][] }[] = [
  { title: 'Learn', hint: 'Read these first', kinds: ['lesson'] },
  { title: 'Practice', hint: 'Use what you read', kinds: ['sql', 'challenge', 'lab', 'ticket'] },
  { title: 'Check yourself', hint: 'Say it out loud', kinds: ['interview', 'mock', 'revision'] },
]

export function Today() {
  const { state, update } = useProgress()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const all = milestones.map((m) => ({ m, ...stats(m, state) }))
  const current = all.find((x) => !x.m.optional && !x.complete) ?? all[all.length - 1]
  const selected = all.find((x) => x.m.id === params.get('m')) ?? current
  const { m, rows, done, total } = selected
  const idx = milestones.indexOf(m)
  const next = rows.find((r) => !isDone(r, state))
  const left = rows.filter((r) => !isDone(r, state)).reduce((a, r) => a + r.task.minutes, 0)
  const mainDone = all.filter((x) => !x.m.optional && x.complete).length
  const mainTotal = milestones.filter((x) => !x.optional).length
  const following = milestones[idx + 1]
  const usedLooks = [...new Set(rows.map((r) => r.look))]
  const open = (id: string) => {
    setParams({ m: id })
    window.scrollTo({ top: 0 })
  }
  const toggle = (key: string, value: boolean) => update((s) => ({ ...s, checks: { ...s.checks, [key]: value } }))
  const missingDeps = m.buildsOn.filter((id) => !all.find((x) => x.m.id === id)!.complete)

  return (
    <div className="page path">
      <header className="path-head">
        <p className="eyebrow">Your path · {mainDone} of {mainTotal} milestones done</p>
        <p className="muted small">Basics first. Each milestone builds on the ones before it, so later topics never start from zero.</p>
      </header>

      <nav className="rail" aria-label="Milestones">
        {all.map(({ m: x, done: d, total: t, complete }) => {
          const cls = ['rail-step', x.id === m.id && 'on', x.id === current.m.id && 'current', complete && 'complete', x.optional && 'optional'].filter(Boolean).join(' ')
          return (
            <button key={x.id} className={cls} onClick={() => open(x.id)} title={`${label(x)}: ${x.title} (${d}/${t})`}>
              <span className="rail-dot" style={{ '--p': `${(d / t) * 100}%` } as CSSProperties}>
                <span>{complete ? '✓' : x.optional ? '+' : milestones.indexOf(x) + 1}</span>
              </span>
              <span className="rail-title">{x.title.split(':')[0]}</span>
            </button>
          )
        })}
      </nav>

      <section className="ms">
        <div className="ms-head">
          <div className="grow">
            <p className="eyebrow">{label(m)}{m.id === current.m.id ? ' · you are here' : ''}</p>
            <h1>{m.title}</h1>
            <p className="ms-why">{m.why}</p>
          </div>
          <div className="ring" style={{ '--p': `${(done / total) * 100}%` } as CSSProperties} aria-label={`${done} of ${total} done`}>
            <span><strong>{done}</strong>/{total}</span>
          </div>
        </div>

        <div className="ms-facts">
          <div>
            <h4>After this you can explain</h4>
            <ul className="learn-list">{m.learn.map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
          <div>
            <h4>Builds on</h4>
            {m.buildsOn.length === 0 ? (
              <p className="muted small">Nothing. This is the starting point.</p>
            ) : (
              <div className="dep-list">
                {m.buildsOn.map((id) => {
                  const dep = all.find((x) => x.m.id === id)!
                  return (
                    <button key={id} className={dep.complete ? 'dep done' : 'dep'} onClick={() => open(id)}>
                      <span className="dep-n">{short(dep.m)}</span>
                      <span className="dep-title">{dep.m.title}</span>
                      <span className="dep-state">{dep.complete ? '✓' : `${dep.done}/${dep.total}`}</span>
                    </button>
                  )
                })}
              </div>
            )}
            {missingDeps.length > 0 && <p className="small dep-note">Not finished yet. You can go on, but terms used here are taught there.</p>}
          </div>
        </div>
      </section>

      {next ? (
        <section className="nextup">
          <span className={`tile lk-${next.look} big-tile`} aria-hidden><Icon look={next.look} size={22} /></span>
          <div className="grow">
            <p className="eyebrow">{done === 0 ? 'Start here' : 'Up next'}</p>
            <h2>{next.title}</h2>
            <p className="muted small">{looks[next.look].label} · about {hours(next.task.minutes)} · {next.detail}</p>
          </div>
          <button className="big" onClick={() => navigate(next.href)}>{done === 0 ? 'Start' : 'Continue'} →</button>
        </section>
      ) : (
        <section className="nextup done">
          <div className="grow">
            <p className="eyebrow">Milestone complete</p>
            <h2>{label(m)} is done.</h2>
            {following && <p className="muted small">Next: {following.title}</p>}
          </div>
          {following && <button className="big" onClick={() => open(following.id)}>{label(following)} →</button>}
        </section>
      )}

      <div className="legend-row">
        {usedLooks.map((l) => (
          <span key={l} className="legend-chip" title={looks[l].hint}>
            <span className={`tile lk-${l} mini`} aria-hidden><Icon look={l} size={13} /></span>{looks[l].label}
          </span>
        ))}
        <span className="muted small legend-left">{left ? `About ${hours(left)} left` : 'All done'}</span>
      </div>

      {groups.map((g, gi) => {
        const gr = rows.filter((r) => g.kinds.includes(r.task.kind))
        if (!gr.length) return null
        const gd = gr.filter((r) => isDone(r, state)).length
        return (
          <section key={g.title} className="tasks">
            <div className="tasks-head">
              <h2><span className="step-n">{gi + 1}</span>{g.title}<span className="muted small step-hint">{g.hint}</span></h2>
              <span className="muted small">{gd}/{gr.length}</span>
            </div>
            <ul className="tasklist">
              {gr.map((r) => {
                const d = isDone(r, state)
                return (
                  <li key={r.key} className={d ? 'task done' : r === next ? 'task next' : 'task'}>
                    <label className="tick" title={r.auto ? 'Completed in the app' : 'Mark as done'}>
                      <input type="checkbox" checked={d} disabled={r.auto} onChange={(e) => toggle(r.key, e.target.checked)} />
                    </label>
                    <Link to={r.href} className="task-body">
                      <span className={`tile lk-${r.look}`} aria-hidden><Icon look={r.look} /></span>
                      <span className="task-text">
                        <span className="task-title">{r.title}</span>
                        <span className="task-detail"><b className={`look-name lk-${r.look}`}>{looks[r.look].label}</b> · {r.detail}</span>
                      </span>
                      <span className="task-time">{hours(r.task.minutes)}</span>
                      <span className="chev" aria-hidden>›</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}

      <p className="muted small path-foot">Ticks turn on by themselves when you finish a lesson (read, quiz and task), pass a SQL exercise or a challenge, or complete a lab or ticket. You can tick anything yourself too.</p>

      <div className="ms-nav">
        {idx > 0 ? <button className="ghost" onClick={() => open(milestones[idx - 1].id)}>← {label(milestones[idx - 1])}</button> : <span />}
        {following && <button className="ghost" onClick={() => open(following.id)}>{label(following)}: {following.title.split(':')[0]} →</button>}
      </div>
    </div>
  )
}

function Icon({ look, size = 18 }: { look: Look; size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{looks[look].icon}</svg>
}
