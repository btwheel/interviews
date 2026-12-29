import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { phases, units } from '../content'
import { useProgress } from '../store/progress'
import { Icon } from '../components/Icons'

const W = 196,
  H = 58,
  COL = 262,
  ROW = 76,
  PAD = 28

export function useLayout() {
  return useMemo(() => {
    const depth: Record<string, number> = {}
    const d = (id: string): number => {
      if (depth[id] !== undefined) return depth[id]
      const u = units.find((x) => x.id === id)
      depth[id] = u && u.prereqs.length ? 1 + Math.max(...u.prereqs.map(d)) : 0
      return depth[id]
    }
    units.forEach((u) => d(u.id))
    const cols: string[][] = []
    units.forEach((u) => {
      ;(cols[depth[u.id]] ??= []).push(u.id)
    })
    const pos: Record<string, { x: number; y: number }> = {}
    cols.forEach((ids, c) =>
      ids.forEach((id, r) => {
        pos[id] = { x: PAD + c * COL, y: PAD + 20 + r * ROW }
      }),
    )
    const rows = Math.max(...cols.map((c) => c.length))
    return { pos, width: PAD * 2 + (cols.length - 1) * COL + W, height: PAD * 2 + 20 + rows * ROW - (ROW - H) }
  }, [])
}

export function RoadmapGraph() {
  const pr = useProgress()
  const nav = useNavigate()
  const { pos, width, height } = useLayout()
  const [hover, setHover] = useState<string | null>(null)
  const related = useMemo(() => {
    if (!hover) return null
    const up = new Set<string>()
    const walk = (id: string) =>
      units
        .find((u) => u.id === id)
        ?.prereqs.forEach((p) => {
          if (!up.has(p)) {
            up.add(p)
            walk(p)
          }
        })
    walk(hover)
    return up
  }, [hover])
  return (
    <div className="map-wrap">
      <svg
        className="map"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Prerequisite map of all units"
      >
        {Array.from({ length: Math.round((width - W) / COL) + 1 }, (_, c) => (
          <text key={c} className="phase-label" x={PAD + c * COL} y={PAD}>
            STEP {c + 1}
          </text>
        ))}
        {units.flatMap((u) =>
          u.prereqs.map((p) => {
            const a = pos[p],
              b = pos[u.id]
            if (!a || !b) return null
            const x1 = a.x + W,
              y1 = a.y + H / 2,
              x2 = b.x,
              y2 = b.y + H / 2,
              mx = (x1 + x2) / 2
            const hot = hover && (u.id === hover ? related?.has(p) : related?.has(u.id) && related?.has(p))
            return (
              <path
                key={p + u.id}
                className={`edge${hot ? ' hot' : hover ? ' dim' : ''}`}
                d={`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`}
              />
            )
          }),
        )}
        {units.map((u) => {
          const p = pos[u.id]
          const st = pr.unitStatus(u.id)
          const g = pr.unitProgress(u.id)
          const label = u.title.length > 26 ? u.title.slice(0, 25) + '…' : u.title
          return (
            <a
              key={u.id}
              href={`#/units/${u.id}`}
              onClick={(e) => {
                e.preventDefault()
                nav(`/units/${u.id}`)
              }}
              onPointerEnter={() => setHover(u.id)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(u.id)}
              onBlur={() => setHover(null)}
            >
              <g className={`node ${st}`} transform={`translate(${p.x},${p.y})`}>
                <title>{`${u.title}: ${u.summary}`}</title>
                <rect width={W} height={H} />
                <text x={12} y={22}>
                  {label}
                </text>
                <text
                  className="sub"
                  x={12}
                  y={39}
                >{`P${u.phase} · ${g.solved}/${g.total} solved${st === 'locked' ? ' · locked' : st === 'done' ? ' · done' : ''}`}</text>
                <rect className="pbar" x={12} y={46} width={W - 24} height={4} rx={2} />
                <rect
                  className="pfill"
                  x={12}
                  y={46}
                  width={g.total ? ((W - 24) * g.solved) / g.total : 0}
                  height={4}
                  rx={2}
                />
              </g>
            </a>
          )
        })}
      </svg>
    </div>
  )
}

export function Roadmap() {
  const pr = useProgress()
  return (
    <>
      <div className="head">
        <div className="eyebrow">ROADMAP · {units.length} UNITS · 6 PHASES</div>
        <h1>The path, in prerequisite order</h1>
        <p className="lede">
          Each unit unlocks when the units it builds on are done (about 60% of its problems solved and the quiz passed).
          Locked units stay open: you can read and try them, the map only tells you what you would be missing. Hover a
          unit to light up everything it depends on.
        </p>
      </div>
      <div className="row small muted" style={{ marginBottom: '0.7rem' }}>
        <span className="status">
          <span className="dot done" />
          Done
        </span>
        <span className="status">
          <span className="dot started" />
          Started
        </span>
        <span className="status">
          <span className="dot ready" />
          Ready
        </span>
        <span className="status">
          <span className="dot locked" />
          Prerequisites missing
        </span>
      </div>
      <RoadmapGraph />
      {phases.map((ph) => (
        <section key={ph.n}>
          <div className="section">
            <h2>
              Phase {ph.n}. {ph.title}
            </h2>
          </div>
          <p className="muted" style={{ maxWidth: '75ch' }}>
            {ph.note}
          </p>
          <div className="list-box">
            {units
              .filter((u) => u.phase === ph.n)
              .map((u) => {
                const st = pr.unitStatus(u.id)
                const g = pr.unitProgress(u.id)
                return (
                  <Link key={u.id} to={`/units/${u.id}`} className={`unit-row ${st}`}>
                    <span className="unit-ico">
                      <Icon name={st === 'done' ? 'check' : u.icon} />
                    </span>
                    <span>
                      <h3>{u.title}</h3>
                      <p>{u.summary}</p>
                      {u.prereqs.length > 0 && (
                        <p>Needs: {u.prereqs.map((id) => units.find((x) => x.id === id)?.title ?? id).join(', ')}</p>
                      )}
                    </span>
                    <span className="small muted" style={{ textAlign: 'right' }}>
                      <span className="status">
                        <span className={`dot ${st}`} />
                        {st === 'locked' ? 'Locked' : st === 'ready' ? 'Ready' : st === 'started' ? 'Started' : 'Done'}
                      </span>
                      <br />
                      {g.solved}/{g.total} problems{g.quiz ? ' · quiz ✓' : ''}
                    </span>
                  </Link>
                )
              })}
          </div>
        </section>
      ))}
    </>
  )
}
