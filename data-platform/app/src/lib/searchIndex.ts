import { lessons, headings, slugify } from '../content'
import { tech } from '../content/tech'
import { challenges } from '../content/challenges'
import { sqlExercises } from '../content/sqlExercises'
import { labs } from '../content/labs'
import { tickets } from '../content/tickets'
import { glossary } from '../content/glossary'

export interface SearchDoc {
  kind: string
  title: string
  text: string
  snippet: string
  path: string
}

const clip = (s: string, n = 110) => (s.length > n ? s.slice(0, n) + '…' : s)

function lessonSections(id: string, body: string): SearchDoc[] {
  const out: SearchDoc[] = []
  const parts = body.split(/\n(?=##\s)/)
  for (const part of parts) {
    const m = /^##\s+(.*)/.exec(part)
    if (!m) continue
    const title = m[1].trim()
    const text = part.replace(/```[\s\S]*?```/g, ' ').replace(/[#*`>|]/g, ' ')
    out.push({ kind: 'Lesson section', title: `${title}`, text, snippet: clip(text.slice(title.length + 3).trim()), path: `/lessons/${id}#${slugify(title)}` })
  }
  const codes = [...body.matchAll(/```(\w+)\n([\s\S]*?)```/g)].filter((c) => c[1] !== 'mermaid')
  codes.forEach((c, i) => out.push({ kind: `Code (${c[1]})`, title: c[2].split('\n')[0].slice(0, 70), text: c[2], snippet: `example ${i + 1} in ${id}`, path: `/lessons/${id}` }))
  return out
}

export function buildIndex(): SearchDoc[] {
  const docs: SearchDoc[] = []
  for (const l of lessons) {
    docs.push({ kind: 'Lesson', title: l.node.title, text: l.node.summary + ' ' + headings(l.body).map((h) => h.text).join(' '), snippet: l.node.summary, path: `/lessons/${l.node.id}` })
    docs.push(...lessonSections(l.node.id, l.body).map((d) => ({ ...d, title: `${l.node.title} › ${d.title}` })))
    for (const q of l.extras.interview) docs.push({ kind: 'Interview Q', title: q.q, text: q.keyPoints.join(' ') + ' ' + q.strongAnswer, snippet: l.node.title, path: `/interview?q=${q.id}` })
  }
  for (const t of tech) docs.push({ kind: 'Technology', title: t.name, text: [t.details, t.problem, t.related.join(' ')].join(' '), snippet: clip(t.problem), path: `/tech?t=${encodeURIComponent(t.name)}` })
  for (const c of challenges) docs.push({ kind: 'Challenge', title: c.title, text: c.statement + ' ' + c.algorithm + ' ' + c.topic, snippet: `${c.difficulty} · ${c.algorithm}`, path: `/challenges/${c.id}` })
  for (const e of sqlExercises) docs.push({ kind: 'SQL exercise', title: e.title, text: e.prompt + ' ' + e.topic, snippet: e.topic, path: `/labs/sql?e=${e.id}` })
  for (const l of labs) docs.push({ kind: 'Lab', title: l.title, text: l.objective + ' ' + l.requirements.join(' '), snippet: clip(l.objective), path: `/labs/${l.id}` })
  for (const t of tickets) docs.push({ kind: t.kind === 'challenge' ? 'Design challenge' : t.kind === 'incident' ? 'Incident' : 'Ticket', title: t.title, text: t.context + ' ' + t.requirements.join(' '), snippet: clip(t.context), path: t.kind === 'challenge' ? `/design/${t.id}` : `/simulator/${t.id}` })
  for (const g of glossary) docs.push({ kind: 'Glossary', title: g.term, text: g.definition + ' ' + g.tr, snippet: clip(g.definition), path: `/glossary?q=${encodeURIComponent(g.term)}` })
  return docs
}
