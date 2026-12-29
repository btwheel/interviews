import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { labs } from '../content/labs'
import { nodeById } from '../content/roadmap'
import { CodeBlock } from '../components/Code'
import { Markdown } from '../components/Markdown'
import { BookmarkButton, NotesBox } from '../components/Notes'
import { useProgress } from '../store/progress'
import { SqlLab } from './SqlLab'
import type { LabFile } from '../types'

function Files({ files }: { files: LabFile[] }) {
  const [open, setOpen] = useState(0)
  if (files.length === 0) return null
  return (
    <div className="files">
      <div className="tabs" role="tablist">
        {files.map((f, i) => (
          <button key={f.path} role="tab" aria-selected={open === i} className={open === i ? 'tab on' : 'tab'} onClick={() => setOpen(i)}>{f.path}</button>
        ))}
      </div>
      <CodeBlock code={files[open].code} lang={files[open].lang} title={files[open].path} />
    </div>
  )
}

export function LabPage() {
  const { id = '' } = useParams()
  const { state, update } = useProgress()
  const [showSolution, setShowSolution] = useState(false)
  if (id === 'lab-sql') return <SqlLab />
  const lab = labs.find((l) => l.id === id)
  if (!lab) return <div className="page"><h1>Lab not found</h1><Link to="/labs">All labs</Link></div>
  const p = state.labs[id] ?? { checks: {}, notes: '', done: false }
  const setLab = (patch: Partial<typeof p>) => update((s) => ({ ...s, labs: { ...s.labs, [id]: { ...(s.labs[id] ?? { checks: {}, notes: '', done: false }), ...patch } } }))
  const checked = lab.steps.filter((_, i) => p.checks[i]).length
  const node = nodeById[lab.roadmap]

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="muted small"><Link to="/labs">Code labs</Link>{node && <> · <Link to={`/lessons/${node.id}`}>{node.title}</Link></>}</p>
          <h1>{lab.title}</h1>
          <p className="row gap wrap">
            <span className="chip">Runs locally</span>
            <span className="muted small">{checked}/{lab.steps.length} steps</span>
            {p.done && <span className="status st-completed">Done</span>}
            <BookmarkButton path={`/labs/${id}`} label={`Lab: ${lab.title}`} />
          </p>
        </div>
      </header>
      <section className="card prose">
        <h2>Objective</h2>
        <p>{lab.objective}</p>
        <h3>Why it matters for this role</h3>
        <Markdown>{lab.why}</Markdown>
        <h3>Prerequisites</h3>
        <ul>{lab.prerequisites.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
      <section className="card">
        <h2>Starter files</h2>
        <Files files={lab.starter} />
      </section>
      <section className="card prose">
        <h2>Requirements</h2>
        <ul>{lab.requirements.map((x) => <li key={x}><Markdown>{x}</Markdown></li>)}</ul>
      </section>
      <section className="card">
        <h2>Steps</h2>
        <ol className="steps">
          {lab.steps.map((s, i) => (
            <li key={i}>
              <label className="check">
                <input type="checkbox" checked={!!p.checks[i]} onChange={(e) => setLab({ checks: { ...p.checks, [i]: e.target.checked } })} />
                <div className="prose"><Markdown>{s}</Markdown></div>
              </label>
            </li>
          ))}
        </ol>
      </section>
      <section className="card prose">
        <h2>Expected result</h2>
        <Markdown>{lab.expected}</Markdown>
        <h3>Tests to run</h3>
        <ul>{lab.tests.map((x) => <li key={x}><Markdown>{x}</Markdown></li>)}</ul>
        <h3>Completion criteria</h3>
        <Markdown>{lab.done}</Markdown>
        <label className="check">
          <input type="checkbox" checked={p.done} disabled={checked < lab.steps.length} onChange={(e) => setLab({ done: e.target.checked })} />
          <span>{checked < lab.steps.length ? 'Finish every step first' : 'I met the completion criteria'}</span>
        </label>
      </section>
      <section className="card prose">
        <h2>Advanced challenge</h2>
        <Markdown>{lab.advanced}</Markdown>
      </section>
      <section className="card">
        <h2>Reference solution</h2>
        {showSolution ? (
          <>
            <Files files={lab.solution} />
            <div className="prose"><Markdown>{lab.solutionNotes}</Markdown></div>
          </>
        ) : <button className="ghost" onClick={() => setShowSolution(true)}>Show reference solution</button>}
      </section>
      <NotesBox noteKey={`lab:${id}`} />
    </div>
  )
}
