import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { units } from '../content'

export function Glossary() {
  const [params] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const all = useMemo(
    () => units.flatMap((u) => u.terms.map((t) => ({ ...t, unit: u }))).sort((a, b) => a.term.localeCompare(b.term)),
    [],
  )
  const rows = all.filter((t) => !q || `${t.term} ${t.tr} ${t.meaning}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <div className="head">
        <div className="eyebrow">GLOSSARY · {all.length} TERMS</div>
        <h1>Words you need, English and Türkçe</h1>
        <p className="lede">
          Every technical term the units teach, with its Turkish equivalent and a plain meaning. Interviews are in
          English: learn the English word, use the Turkish one to anchor it.
        </p>
      </div>
      <div className="filters">
        <input
          autoFocus
          placeholder="Search a term in English or Turkish"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <div className="terms">
        {rows.map((t) => (
          <div key={t.unit.id + t.term} className="term">
            <b>{t.term}</b>
            <span className="tr">{t.tr}</span>
            <p>{t.meaning}</p>
            <p className="small">
              <Link to={`/units/${t.unit.id}`}>{t.unit.title}</Link>
            </p>
          </div>
        ))}
      </div>
    </>
  )
}
