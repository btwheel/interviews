import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { lessonById, lessons, headings } from '../content'
import { nodeById, roadmap } from '../content/roadmap'
import { labs } from '../content/labs'
import { milestoneLabel } from '../content/plan'
import { Markdown } from '../components/Markdown'
import { Primer } from '../components/Primer'
import { BigPicture, CheatSheet } from '../components/LessonVisuals'
import { Media } from '../components/Media'
import { tracks } from '../content/tracks'
import { Quiz } from '../components/Quiz'
import { NotesBox, BookmarkButton } from '../components/Notes'
import { lessonProgress, useProgress } from '../store/progress'
import { isCompleted, nodeStatus, statusLabel, TASK_MIN, threshold, bestScore } from '../lib/mastery'

export function LessonPage() {
  const { id = '' } = useParams()
  const lesson = lessonById[id]
  const node = nodeById[id]
  const { state, update } = useProgress()
  const location = useLocation()
  const end = useRef<HTMLDivElement>(null)
  const [reachedEnd, setReachedEnd] = useState(false)
  const tocRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState('')
  const barRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let frame = 0
    const spy = () => {
      frame = 0
      const links = [...(tocRef.current?.querySelectorAll<HTMLAnchorElement>('a[data-slug]') ?? [])]
      let current = links[0]?.dataset.slug ?? ''
      for (const a of links) {
        const el = document.getElementById(a.dataset.slug ?? '')
        if (el && el.getBoundingClientRect().top <= 140) current = a.dataset.slug ?? current
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = links[links.length - 1]?.dataset.slug ?? current
      setActive(current)
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(spy) }
    spy()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [id])

  useEffect(() => {
    const toc = tocRef.current
    const link = toc?.querySelector<HTMLAnchorElement>(`a[data-slug="${active}"]`)
    const bar = barRef.current
    if (!toc || !link || !bar) return
    bar.style.transform = `translateY(${link.offsetTop}px)`
    bar.style.height = `${link.offsetHeight}px`
    bar.style.opacity = '1'
    const top = link.offsetTop - toc.clientHeight / 2
    if (link.offsetTop < toc.scrollTop + 40 || link.offsetTop > toc.scrollTop + toc.clientHeight - 40) toc.scrollTo({ top, behavior: 'smooth' })
  }, [active])

  useEffect(() => {
    setReachedEnd(false)
    if (id) update((s) => (s.current === id ? s : { ...s, current: id }))
  }, [id, update])

  useEffect(() => {
    if (!end.current) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setReachedEnd(true))
    io.observe(end.current)
    return () => io.disconnect()
  }, [id])

  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [location.hash, id])

  if (!node) return <div className="page"><h1>Not found</h1><Link to="/lessons">All modules</Link></div>
  if (!lesson) return <div className="page"><h1>{node.title}</h1><p className="muted">Lesson content is missing for this node.</p></div>

  const p = lessonProgress(state, id)
  const st = nodeStatus(state, node)
  const tocItems = [
    ...(lesson.visual ? [{ depth: 2, text: 'The big picture', slug: 'big-picture' }] : []),
    ...(lesson.media ? [{ depth: 2, text: 'Watch and explore', slug: 'watch-and-explore' }] : []),
    ...headings(lesson.body),
    ...(lesson.visual ? [{ depth: 2, text: 'Interview cheat sheet', slug: 'cheat-sheet' }] : []),
    { depth: 2, text: 'Knowledge check', slug: 'knowledge-check' },
    { depth: 2, text: 'Practical task', slug: 'practical-task' },
  ]
  const passed = new Set(tocItems.slice(0, Math.max(0, tocItems.findIndex((h) => h.slug === active))).map((h) => h.slug))
  const idx = lessons.findIndex((l) => l.node.id === id)
  const prev = lessons[idx - 1]
  const next = lessons[idx + 1]
  const missingPrereqs = node.prereqs.filter((pid) => !isCompleted(state, nodeById[pid]))
  const nodeLabs = labs.filter((l) => node.labs.includes(l.id))
  const setP = (patch: Partial<typeof p>) => update((s) => ({ ...s, lessons: { ...s.lessons, [id]: { ...lessonProgress(s, id), ...patch } } }))

  return (
    <div className="page lesson-layout">

      <article className="lesson">
        <header className="lesson-head">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/lessons" className="crumb">Lessons</Link>
            <span className="sep" aria-hidden>›</span>
            <Link to={`/lessons#track-${node.track}`} className="crumb">{tracks.find((t) => t.id === node.track)?.label}</Link>
            <span className="sep" aria-hidden>›</span>
            <span className="crumb here" aria-current="page">{node.title}</span>
          </nav>
          <div className="lesson-meta">
            <Link to={`/lessons#${node.id}`} className={`prio ${node.priority}`} title="Priority. P0 means you must know it for the interview. Click to see all modules.">{node.priority}</Link>
            <Link to="/progress" className={`status st-${st}`} title="Your status for this module. Click to see your progress.">{statusLabel[st]}</Link>
            {milestoneLabel(node.id).text && <Link to={milestoneLabel(node.id).to} className="meta-chip" title="Open this milestone on your path">{milestoneLabel(node.id).text}</Link>}
            <span className="meta-chip plain" title="Time to study">{node.effort}</span>
            <span className="grow" />
            <BookmarkButton path={`/lessons/${id}`} label={node.title} />
          </div>
          <h1>{node.title}</h1>
          <p className="lede">{node.summary}</p>
        </header>

        {missingPrereqs.length > 0 && (
          <div className="banner warn">
            Prerequisite{missingPrereqs.length > 1 ? 's' : ''} not complete: {missingPrereqs.map((pid, i) => <span key={pid}>{i > 0 && ', '}<Link to={`/lessons/${pid}`}>{nodeById[pid].title}</Link></span>)}. You can read on, but this lesson assumes them.
          </div>
        )}

        <Primer node={node} primer={lesson.primer} />
        {lesson.visual && <BigPicture v={lesson.visual} />}
        {lesson.media && <Media items={lesson.media} />}

        <details className="card lesson-details">
          <summary>More about this lesson <span className="muted small">why it matters, depth, labs</span></summary>
          <div className="meta-grid">
          <div><h4>Why it matters</h4><p>{node.why}</p></div>
          <div><h4>Required depth</h4><p>{node.depth}</p></div>
          {nodeLabs.length > 0 && <div><h4>Labs</h4><ul>{nodeLabs.map((l) => <li key={l.id}><Link to={`/labs/${l.id}`}>{l.title}</Link></li>)}</ul></div>}
          </div>
        </details>

        <Markdown>{lesson.body}</Markdown>

        {lesson.visual && <CheatSheet v={lesson.visual} />}

        <div ref={end} className="read-gate">
          <label className={reachedEnd || p.read ? 'check' : 'check disabled'}>
            <input type="checkbox" checked={p.read} disabled={!reachedEnd && !p.read} onChange={(e) => setP({ read: e.target.checked })} />
            I read the full lesson and can explain the objectives above
          </label>
          {!reachedEnd && !p.read && <span className="muted small">Scroll to the end of the lesson to enable.</span>}
        </div>

        <Quiz node={node} pool={lesson.extras.quiz} />

        <section className="card" id="practical-task">
          <h2>Practical task: {lesson.extras.task.title}</h2>
          <ol>{lesson.extras.task.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          <p><strong>Evidence required:</strong> {lesson.extras.task.evidence}</p>
          <textarea rows={6} value={p.taskEvidence} placeholder="Paste your output, query, config or explanation here." onChange={(e) => setP({ taskEvidence: e.target.value, taskDone: p.taskDone && e.target.value.trim().length >= TASK_MIN })} />
          <label className={p.taskEvidence.trim().length >= TASK_MIN ? 'check' : 'check disabled'}>
            <input type="checkbox" checked={p.taskDone} disabled={p.taskEvidence.trim().length < TASK_MIN} onChange={(e) => setP({ taskDone: e.target.checked })} />
            Task completed (needs at least {TASK_MIN} characters of evidence)
          </label>
        </section>

        <section className="card">
          <h2>Mastery</h2>
          <ul className="mastery">
            <li className={p.read ? 'ok' : ''}>Lesson read</li>
            <li className={bestScore(state, id) >= threshold(node) ? 'ok' : ''}>Knowledge check ≥ {threshold(node)}% (best {bestScore(state, id)}%)</li>
            <li className={p.taskDone ? 'ok' : ''}>Practical task with evidence</li>
            <li className={lesson.extras.interview.length ? '' : 'ok'}>Optional: answer this module&apos;s questions in the <Link to={`/interview?topic=${id}`}>Interview center</Link></li>
          </ul>
        </section>

        <NotesBox noteKey={`lesson:${id}`} title="Lesson notes" />

        <nav className="prevnext">
          {prev ? <Link to={`/lessons/${prev.node.id}`}>← {prev.node.title}</Link> : <span />}
          {next ? <Link to={`/lessons/${next.node.id}`}>{next.node.title} →</Link> : <Link to="/roadmap">Back to roadmap</Link>}
        </nav>
        <p className="muted small">Module {idx + 1} of {lessons.length} · {roadmap.length} nodes in the roadmap</p>
      </article>

      <nav className="toc" ref={tocRef}>
        <p className="toc-title">On this page</p>
        <span className="toc-bar" ref={barRef} aria-hidden />
        {tocItems.map((h) => (
          <a
            key={h.slug}
            href={`#${h.slug}`}
            data-slug={h.slug}
            className={[h.depth === 3 ? 'toc-sub' : '', h.slug === active ? 'active' : '', passed.has(h.slug) ? 'passed' : ''].join(' ').trim() || undefined}
            onClick={(e) => { e.preventDefault(); document.getElementById(h.slug)?.scrollIntoView({ behavior: 'smooth' }) }}
          >
            {h.text}
          </a>
        ))}
      </nav>
    </div>
  )
}
