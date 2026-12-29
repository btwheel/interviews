import type { Resource } from '../content/resources'
import type { Level } from '../content/syllabus'

export default function Resources({ items, level }: { items: Resource[]; level?: Level }) {
  const sorted = level
    ? [...items].sort((a, b) => Number(b.levels.includes(level)) - Number(a.levels.includes(level)))
    : items
  return (
    <div className="grid">
      {sorted.map((r) => (
        <div key={r.id} className="card" style={{ opacity: level && !r.levels.includes(level) ? 0.72 : 1 }}>
          <div className="row" style={{ gap: 6, marginBottom: 6 }}>
            <span className="tag lvl">{r.levels.length > 1 ? `${r.levels[0]}–${r.levels.at(-1)}` : r.levels[0]}</span>
            <span className="tag">{r.kind}</span>
            {r.accent && <span className="tag">{r.accent}</span>}
            {r.transcript && <span className="tag good">transcript</span>}
            {r.paid && <span className="tag warn">paid</span>}
          </div>
          <h3>
            {r.url ? (
              <a href={r.url} target="_blank" rel="noreferrer">
                {r.name}
              </a>
            ) : (
              r.name
            )}
          </h3>
          <p className="muted" style={{ margin: 0 }}>
            {r.why}
          </p>
          {r.where && <small>{r.where}</small>}
        </div>
      ))}
    </div>
  )
}
