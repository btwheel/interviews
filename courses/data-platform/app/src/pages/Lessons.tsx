import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { roadmap } from '../content/roadmap'
import { lessonById } from '../content'
import { milestoneLabel } from '../content/plan'
import { useProgress } from '../store/progress'
import { bestScore, nodeStatus, statusLabel, threshold } from '../lib/mastery'
import { tracks } from '../content/tracks'

export function LessonsPage() {
  const { state } = useProgress()
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
    return () => clearTimeout(t)
  }, [hash])
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Learning modules</h1>
          <p className="muted">{roadmap.length} modules. A module is complete when you read it to the end, score at least the threshold on its knowledge check, and record its practical task.</p>
        </div>
      </header>
      {tracks.map((t) => {
        const nodes = roadmap.filter((n) => n.track === t.id).sort((a, b) => a.day - b.day)
        if (nodes.length === 0) return null
        return (
          <section key={t.id} id={`track-${t.id}`} className={hash === `#track-${t.id}` ? 'card track-card target' : 'card track-card'}>
            <h2>{t.label}</h2>
            <ul className="list">
              {nodes.map((n) => {
                const st = nodeStatus(state, n)
                return (
                  <li key={n.id} id={n.id} className={hash === `#${n.id}` ? 'lesson-row target' : 'lesson-row'}>
                    <span className={`prio ${n.priority}`}>{n.priority}</span>
                    <div className="grow">
                      <Link to={`/lessons/${n.id}`}><strong>{n.title}</strong></Link>
                      <div className="muted small">{n.summary}</div>
                    </div>
                    <span className="muted small nowrap">{milestoneLabel(n.id).text} · {n.effort}</span>
                    <span className="muted small nowrap">{lessonById[n.id] ? `quiz ${bestScore(state, n.id)}/${threshold(n)}` : 'no content'}</span>
                    <span className={`status st-${st}`}>{statusLabel[st]}</span>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
