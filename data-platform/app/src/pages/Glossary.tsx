import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { glossary } from '../content/glossary'
import { slugify } from '../content'

export function GlossaryPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const area = params.get('area') ?? 'all'
  const areas = useMemo(() => ['all', ...new Set(glossary.map((g) => g.area))], [])
  const needle = q.toLowerCase()
  const list = glossary
    .filter((g) => area === 'all' || g.area === area)
    .filter((g) => !needle || [g.term, g.tr, g.definition, ...g.related].join(' ').toLowerCase().includes(needle))
    .sort((a, b) => a.term.localeCompare(b.term))
  const set = (k: string, v: string) => {
    const next = new URLSearchParams(params)
    if (v && v !== 'all') next.set(k, v)
    else next.delete(k)
    setParams(next, { replace: true })
  }
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Technical glossary</h1>
          <p className="muted">{glossary.length} terms. English term, Turkish explanation, definition, example, and an interview question for each.</p>
        </div>
      </header>
      <div className="row gap wrap" style={{ marginBottom: '1rem' }}>
        <input className="grow" type="search" placeholder="Filter terms" value={q} onChange={(e) => set('q', e.target.value)} aria-label="Filter glossary" />
        <select value={area} onChange={(e) => set('area', e.target.value)} aria-label="Area">
          {areas.map((a) => <option key={a} value={a}>{a === 'all' ? 'All topics' : a}</option>)}
        </select>
      </div>
      {list.length === 0 && <p className="muted">No term matches “{q}”.</p>}
      <div className="glossary">
        {list.map((g) => {
          return (
            <article key={g.term} id={slugify(g.term)} className="card term">
              <div className="row between wrap">
                <h3>{g.term}</h3>
                <span className="chip">{g.area}</span>
              </div>
              <p className="tr"><span className="muted small">TR</span> {g.tr}</p>
              <p>{g.definition}</p>
              <p className="small"><span className="muted">Example:</span> {g.example}</p>
              {g.related.length > 0 && (
                <p className="small"><span className="muted">Related:</span>{' '}
                  {g.related.map((r, i) => <span key={r}>{i > 0 && ', '}<Link to={`/glossary?q=${encodeURIComponent(r)}`}>{r}</Link></span>)}
                </p>
              )}
              <p className="small q"><span className="muted">Interview:</span> {g.question}</p>
            </article>
          )
        })}
      </div>
    </div>
  )
}
