import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { dependents, unitById, units } from '../content'
import { useProgress } from '../store/progress'
import { Markdown, headings } from '../components/Markdown'
import { CodeBlock } from '../components/Code'
import { Icon } from '../components/Icons'
import { practiceUrl } from '../lib/urls'
import type { ListTag, Practice, QuizItem, UnitWithLesson } from '../types'

export const listName: Record<ListTag, string> = {
  blind75: 'Blind 75',
  neetcode150: 'NeetCode 150',
  grind75: 'Grind 75',
  top150: 'Top Interview 150',
  'hackerrank-kit': 'HackerRank Kit',
}
export const extKey = (p: Pick<Practice, 'site' | 'slug' | 'url' | 'title'>) =>
  `${p.site}:${p.slug ?? p.url ?? p.title}`

const TABS = ['learn', 'problems', 'practice', 'resources', 'quiz'] as const
type Tab = (typeof TABS)[number]

export function UnitPage() {
  const { id = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const u = unitById[id]
  const pr = useProgress()
  if (!u)
    return (
      <div className="head">
        <h1>Unit not found</h1>
        <p className="lede">
          This unit is not written yet. <Link to="/roadmap">Back to the roadmap</Link>.
        </p>
      </div>
    )
  const tab = (TABS as readonly string[]).includes(params.get('tab') ?? '') ? (params.get('tab') as Tab) : 'learn'
  const setTab = (t: Tab) => setParams(t === 'learn' ? {} : { tab: t }, { replace: true })
  const st = pr.unitStatus(u.id)
  const g = pr.unitProgress(u.id)
  const missing = u.prereqs.filter((p) => !pr.isUnitDone(p))
  const idx = units.findIndex((x) => x.id === u.id)
  const need = Math.ceil(g.total * 0.6)
  const q = pr.quiz[u.id]

  return (
    <>
      <div className="head">
        <div className="eyebrow">
          <span>
            PHASE {u.phase} · UNIT {idx + 1}/{units.length}
          </span>
          <span className="status">
            <span className={`dot ${st}`} />
            {st.toUpperCase()}
          </span>
        </div>
        <h1>{u.title}</h1>
        <p className="lede">{u.summary}</p>
        <div className="row" style={{ marginTop: '1rem' }}>
          <div style={{ width: 220 }}>
            <div className="bar">
              <i style={{ width: `${g.total ? (100 * g.solved) / g.total : 0}%` }} />
            </div>
          </div>
          <span className="small muted">
            {g.solved}/{g.total} solved ({need} needed) · lesson {g.read ? 'read' : 'not read'} · quiz{' '}
            {q ? `${q.score}/${q.total}` : 'not taken'}
            {g.quiz ? ' ✓' : ''}
          </span>
        </div>
      </div>

      {missing.length > 0 && (
        <div className="banner">
          <Icon name="lock" />
          <span className="grow">
            This unit builds on{' '}
            {missing.map((m, i) => (
              <span key={m}>
                {i > 0 && ', '}
                <Link to={`/units/${m}`}>{unitById[m]?.title ?? m}</Link>
              </span>
            ))}
            , not done yet. You can still study it; expect gaps.
          </span>
        </div>
      )}
      {st === 'done' && (
        <div className="banner ok">
          <Icon name="check" />
          <span>
            Unit complete.{' '}
            {dependents(u.id).length > 0 && (
              <>
                It unlocks{' '}
                {dependents(u.id).map((d, i) => (
                  <span key={d.id}>
                    {i > 0 && ', '}
                    <Link to={`/units/${d.id}`}>{d.title}</Link>
                  </span>
                ))}
                .
              </>
            )}
          </span>
        </div>
      )}

      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            className={tab === t ? 'on' : ''}
            onClick={() => setTab(t)}
          >
            {t[0].toUpperCase() + t.slice(1)}
            <span className="count">
              {t === 'problems'
                ? `${g.solved}/${u.problems.length}`
                : t === 'practice'
                  ? u.practice.length
                  : t === 'resources'
                    ? u.resources.length
                    : t === 'quiz'
                      ? u.quiz.length
                      : ''}
            </span>
          </button>
        ))}
      </div>

      {tab === 'learn' && <Learn u={u} />}
      {tab === 'problems' && <Problems u={u} />}
      {tab === 'practice' && <PracticeList items={u.practice} />}
      {tab === 'resources' && <Resources u={u} />}
      {tab === 'quiz' && <Quiz key={u.id} unit={u.id} items={u.quiz} />}

      <div className="row" style={{ marginTop: '2.5rem', justifyContent: 'space-between' }}>
        {idx > 0 ? <Link to={`/units/${units[idx - 1].id}`}>← {units[idx - 1].title}</Link> : <span />}
        {idx < units.length - 1 && <Link to={`/units/${units[idx + 1].id}`}>{units[idx + 1].title} →</Link>}
      </div>
    </>
  )
}

function Learn({ u }: { u: UnitWithLesson }) {
  const pr = useProgress()
  const [lang, setLang] = useState<'js' | 'py'>('js')
  const toc = headings(u.lesson)
  return (
    <div className="layout-toc">
      <div>
        <div className="grid2">
          <div className="card">
            <h3>Why it matters</h3>
            <p className="small" style={{ margin: 0 }}>
              {u.why}
            </p>
          </div>
          <div className="card">
            <h3>After this unit you can</h3>
            <ul className="outcomes small">
              {u.outcomes.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>
        </div>
        {u.prereqs.length > 0 && (
          <p className="small muted" style={{ marginTop: '1rem' }}>
            Builds on:{' '}
            {u.prereqs.map((p, i) => (
              <span key={p}>
                {i > 0 && ', '}
                <Link to={`/units/${p}`}>{unitById[p]?.title ?? p}</Link>
              </span>
            ))}
          </p>
        )}
        <h2 id="words" style={{ marginTop: '1.8rem' }}>
          Words you need
        </h2>
        <div className="terms">
          {u.terms.map((t) => (
            <div key={t.term} className="term">
              <b>{t.term}</b>
              <span className="tr">{t.tr}</span>
              <p>{t.meaning}</p>
            </div>
          ))}
        </div>
        <Markdown>{u.lesson}</Markdown>
        <h2 id="template" style={{ marginTop: '2rem' }}>
          Template: {u.template.title}
        </h2>
        <div className="seg">
          <button className={lang === 'js' ? 'on' : ''} onClick={() => setLang('js')}>
            JavaScript
          </button>
          <button className={lang === 'py' ? 'on' : ''} onClick={() => setLang('py')}>
            Python
          </button>
        </div>
        <CodeBlock code={u.template[lang]} lang={lang} />
        <h2 id="complexity-table">Complexity</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Operation</th>
                <th>Time</th>
                <th>Space</th>
              </tr>
            </thead>
            <tbody>
              {u.complexity.map((c) => (
                <tr key={c.op}>
                  <td>{c.op}</td>
                  <td className="mono">{c.time}</td>
                  <td className="mono">{c.space}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h2 id="signals">When to reach for it</h2>
        <ul className="signals">
          {u.signals.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <div className="row" style={{ marginTop: '1.6rem' }}>
          {pr.read[u.id] ? (
            <span className="chip">Lesson read ✓</span>
          ) : (
            <button onClick={() => pr.markRead(u.id)}>Mark lesson as read</button>
          )}
          <Link className="button ghost" to={`/units/${u.id}?tab=problems`}>
            Go to problems
          </Link>
        </div>
      </div>
      <nav className="toc" aria-label="On this page">
        <b className="small">On this page</b>
        <a
          href="#words"
          onClick={(e) => {
            e.preventDefault()
            document.getElementById('words')?.scrollIntoView({ behavior: 'smooth' })
          }}
        >
          Words you need
        </a>
        {[
          ...toc,
          { id: 'template', title: 'Template' },
          { id: 'complexity-table', title: 'Complexity' },
          { id: 'signals', title: 'When to reach for it' },
        ].map((h) => (
          <a
            key={h.id}
            href={`#${h.id}`}
            onClick={(e) => {
              e.preventDefault()
              document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            {h.title}
          </a>
        ))}
      </nav>
    </div>
  )
}

function Problems({ u }: { u: UnitWithLesson }) {
  const pr = useProgress()
  return (
    <>
      <p className="muted small">
        Ordered easy to hard. Each one runs in the browser against its tests. Solve {Math.ceil(u.problems.length * 0.6)}{' '}
        of {u.problems.length} and pass the quiz to finish the unit.
      </p>
      <div className="list-box">
        {u.problems.map((p) => (
          <Link key={p.id} to={`/problems/${p.id}`} className="prob-row">
            <span className={pr.solved[p.id] ? 'tick on' : 'tick'}>
              {pr.solved[p.id] && <Icon name="check" size={12} />}
            </span>
            <span>
              <b>{p.title}</b>
              <span className="sub">
                {p.pattern} · {p.source.site}
                {p.lists?.length ? ' · ' + p.lists.map((l) => listName[l]).join(', ') : ''}
              </span>
            </span>
            <span className={`chip ${p.difficulty}`}>{p.difficulty}</span>
            <span className="small muted mono">{p.complexity.time}</span>
          </Link>
        ))}
      </div>
    </>
  )
}

export function PracticeList({ items }: { items: Practice[] }) {
  const pr = useProgress()
  return (
    <>
      <p className="muted small">
        More problems on the same pattern, on the original sites. Solve them there and tick them here to track them.
      </p>
      <div className="list-box">
        {items.map((p) => {
          const key = extKey(p)
          const url = practiceUrl(p)
          return (
            <div key={key} className="prob-row">
              <button
                className={pr.ext[key] ? 'tick on' : 'tick'}
                onClick={() => pr.toggleExt(key)}
                aria-label={`Mark ${p.title} as done`}
              >
                {pr.ext[key] && <Icon name="check" size={12} />}
              </button>
              <a href={url} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
                <b>{p.title}</b>
                <span className="sub">
                  {p.site}
                  {p.lists?.length ? ' · ' + p.lists.map((l) => listName[l]).join(', ') : ''} ↗
                </span>
              </a>
              <span className={`chip ${p.difficulty}`}>{p.difficulty}</span>
              <span />
            </div>
          )
        })}
      </div>
    </>
  )
}

function Resources({ u }: { u: UnitWithLesson }) {
  return (
    <div className="list-box">
      {u.resources.map((r) => (
        <a key={r.url} className="res" href={r.url} target="_blank" rel="noreferrer">
          <span className="unit-ico">
            <Icon
              name={
                r.kind === 'video' || r.kind === 'course'
                  ? 'video'
                  : r.kind === 'interactive'
                    ? 'interactive'
                    : 'article'
              }
            />
          </span>
          <span>
            <b>{r.title}</b>
            <p>{r.why}</p>
            <span className="small muted">{r.source}</span>
          </span>
          <span className="small muted" style={{ textAlign: 'right' }}>
            {r.kind}
            {r.minutes ? (
              <>
                <br />
                {r.minutes} min
              </>
            ) : null}
          </span>
        </a>
      ))}
    </div>
  )
}

function Quiz({ unit, items }: { unit: string; items: QuizItem[] }) {
  const pr = useProgress()
  const [picked, setPicked] = useState<Record<number, number>>({})
  const answered = Object.keys(picked).length
  const score = items.filter((q, i) => picked[i] === q.answer).length
  const finished = answered === items.length
  return (
    <div style={{ maxWidth: '72ch' }}>
      {items.map((q, i) => (
        <div key={i} className="quiz-q">
          <b>
            {i + 1}. {q.q}
          </b>
          {q.options.map((o, j) => {
            const cls = picked[i] === undefined ? '' : j === q.answer ? 'right' : picked[i] === j ? 'wrong' : ''
            return (
              <button
                key={j}
                className={`opt ${cls}`}
                disabled={picked[i] !== undefined}
                onClick={() => {
                  const next = { ...picked, [i]: j }
                  setPicked(next)
                  if (Object.keys(next).length === items.length)
                    pr.saveQuiz(unit, items.filter((x, k) => next[k] === x.answer).length, items.length)
                }}
              >
                {o}
              </button>
            )
          })}
          {picked[i] !== undefined && <div className="explain">{q.explain}</div>}
        </div>
      ))}
      {finished && (
        <div className={score / items.length >= 0.7 ? 'banner ok' : 'banner'}>
          <b>
            {score}/{items.length}
          </b>
          <span className="grow">
            {score / items.length >= 0.7
              ? 'Passed. This counts toward finishing the unit.'
              : 'Under 70%. Reread the lesson parts you missed and try again.'}
          </span>
          <button className="ghost small" onClick={() => setPicked({})}>
            Retake
          </button>
        </div>
      )}
    </div>
  )
}
