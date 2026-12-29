import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { roadmap, nodeById } from '../content/roadmap'
import { milestones, milestoneLabel } from '../content/plan'
import { useProgress } from '../store/progress'
import { nodeStatus, statusLabel, bestScore, type NodeStatus } from '../lib/mastery'
import type { RoadmapNode } from '../types'

const W = 196
const H = 74
const GX = 26
const GY = 64
const trackOrder = ['design', 'data', 'streaming', 'platform', 'ai', 'coding']

function layout(nodes: RoadmapNode[]) {
  const depth: Record<string, number> = {}
  const d = (id: string): number => (depth[id] ??= Math.max(-1, ...nodeById[id].prereqs.map(d)) + 1)
  nodes.forEach((n) => d(n.id))
  const layers: RoadmapNode[][] = []
  nodes.forEach((n) => (layers[depth[n.id]] ??= []).push(n))
  layers.forEach((l) => l.sort((a, b) => trackOrder.indexOf(a.track) - trackOrder.indexOf(b.track) || a.day - b.day))
  const maxCols = Math.max(...layers.map((l) => l.length))
  const width = maxCols * (W + GX) - GX
  const pos: Record<string, { x: number; y: number }> = {}
  layers.forEach((l, li) => {
    const offset = (width - (l.length * (W + GX) - GX)) / 2
    l.forEach((n, i) => (pos[n.id] = { x: offset + i * (W + GX), y: li * (H + GY) }))
  })
  return { pos, width, height: layers.length * (H + GY) - GY }
}

export function Roadmap() {
  const { state } = useProgress()
  const navigate = useNavigate()
  const [hover, setHover] = useState<string | null>(null)
  const { pos, width, height } = useMemo(() => layout(roadmap), [])
  const related = useMemo(() => {
    if (!hover) return new Set<string>()
    const s = new Set([hover, ...nodeById[hover].prereqs])
    roadmap.forEach((n) => n.prereqs.includes(hover) && s.add(n.id))
    return s
  }, [hover])

  const statuses = Object.fromEntries(roadmap.map((n) => [n.id, nodeStatus(state, n)])) as Record<string, NodeStatus>

  return (
    <div className="page wide">
      <header className="page-head">
        <div>
          <h1>Interactive roadmap</h1>
          <p className="muted">Arrows point from prerequisite to dependent. Click a node to open its lesson.</p>
        </div>
      </header>

      <div className="legend">
        {(Object.keys(statusLabel) as NodeStatus[]).map((s) => (
          <span key={s} className={`legend-item st-${s}`}><i />{statusLabel[s]}</span>
        ))}
        <span className="legend-item"><b className="prio P0">P0</b> critical</span>
        <span className="legend-item"><b className="prio P1">P1</b> supporting</span>
        <span className="legend-item"><b className="prio P2">P2</b> familiarity</span>
      </div>

      <div className="graph-scroll">
        <div className="graph" style={{ width, height }}>
          <svg width={width} height={height} className="edges" aria-hidden>
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M 0 0 L 10 5 L 0 10 z" className="arrow-head" />
              </marker>
            </defs>
            {roadmap.flatMap((n) =>
              n.prereqs.map((p) => {
                const a = pos[p]
                const b = pos[n.id]
                const x1 = a.x + W / 2
                const y1 = a.y + H
                const x2 = b.x + W / 2
                const y2 = b.y
                const my = (y1 + y2) / 2
                const lit = hover && related.has(n.id) && related.has(p) && (n.id === hover || p === hover)
                return (
                  <path key={p + n.id} d={`M ${x1} ${y1} C ${x1} ${my}, ${x2} ${my}, ${x2} ${y2 - 2}`} className={lit ? 'edge lit' : 'edge'} markerEnd="url(#arrow)" />
                )
              }),
            )}
          </svg>
          {roadmap.map((n) => {
            const st = statuses[n.id]
            const dim = hover !== null && !related.has(n.id)
            const score = bestScore(state, n.id)
            return (
              <button
                key={n.id}
                className={`gnode st-${st}${dim ? ' dim' : ''}`}
                style={{ left: pos[n.id].x, top: pos[n.id].y, width: W, height: H }}
                onClick={() => navigate(`/lessons/${n.id}`)}
                onPointerEnter={() => setHover(n.id)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(n.id)}
                onBlur={() => setHover(null)}
                title={`${n.title} — ${statusLabel[st]}${n.prereqs.length ? '. Needs: ' + n.prereqs.map((p) => nodeById[p].title).join(', ') : ''}`}
              >
                <span className="gnode-top">
                  <b className={`prio ${n.priority}`}>{n.priority}</b>
                  <span className="muted small">{milestoneLabel(n.id).text}</span>
                </span>
                <span className="gnode-title">{n.title}</span>
                <span className="gnode-meta small">{statusLabel[st]}{score > 0 ? ` · quiz ${score}%` : ''}</span>
              </button>
            )
          })}
        </div>
      </div>

      <section className="card">
        <h2>Milestones</h2>
        <p className="muted">The same topics in learning order. Each milestone builds on the ones before it. <Link to="/">Open your path</Link>.</p>
        <ol className="days">
          {milestones.map((m, i) => (
            <li key={m.id}>
              <Link to={`/?m=${m.id}`} className="day-num">{m.optional ? 'Extra' : `M${i + 1}`}</Link>
              <div>
                <strong>{m.title}</strong>
                <div className="chips">
                  {m.tasks.filter((t) => t.kind === 'lesson').map((t) => (
                    <Link key={t.ref} to={`/lessons/${t.ref}`} className={`chip st-${statuses[t.ref]}`}>{nodeById[t.ref].title}</Link>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
