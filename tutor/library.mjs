// Read access to the study content of every interview. The tutor's MCP server and the public one both use it.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join, resolve, relative, sep, extname } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const TEXT = new Set(['.md', '.ts', '.tsx', '.json', '.sql', '.java', '.yaml', '.yml', '.txt'])

export function workspaces() {
  const courses = readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(root, d.name, 'workspace.json')))
    .map((d) => ({ slug: d.name, ...JSON.parse(readFileSync(join(root, d.name, 'workspace.json'), 'utf8')) }))
  return [...courses, { slug: 'site', title: 'Jobs and businesses', role: 'One interview page per profession, one guide per kind of business', summary: 'Files are roles/<job>.json, business/<id>.json and company/<department>.json. The Turkish versions are in roles/tr and business/tr.', content: ['roles', 'business', 'company'] }]
}

function workspace(slug) {
  const ws = workspaces().find((w) => w.slug === slug)
  if (!ws) throw new Error(`Unknown workspace "${slug}". Known: ${workspaces().map((w) => w.slug).join(', ')}`)
  return ws
}

export function files(ws) {
  const out = []
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name)
      if (e.isDirectory()) walk(p)
      else if (TEXT.has(extname(e.name))) out.push(p)
    }
  }
  for (const c of ws.content ?? []) {
    const dir = resolve(root, ws.slug, c)
    if (existsSync(dir)) walk(dir)
  }
  return out
}

function inside(ws, path) {
  const full = resolve(root, ws.slug, path)
  const ok = (ws.content ?? []).some((c) => {
    const base = resolve(root, ws.slug, c)
    return full === base || full.startsWith(base + sep)
  })
  if (!ok || !existsSync(full) || statSync(full).isDirectory()) throw new Error(`No readable file at "${path}". Use search or list_lessons to find paths.`)
  return full
}

export const tools = {
  list_workspaces: {
    description: 'List the interview workspaces (one per company application) with role and summary.',
    inputSchema: { type: 'object', properties: {} },
    run: () => workspaces().map((w) => `${w.slug}: ${w.title} — ${w.role}\n  ${w.summary}`).join('\n'),
  },
  list_lessons: {
    description: 'List the lesson files of a workspace with their first paragraph, to find which lesson covers a topic.',
    inputSchema: { type: 'object', properties: { workspace: { type: 'string' } }, required: ['workspace'] },
    run: ({ workspace: slug }) => {
      const ws = workspace(slug)
      const all = files(ws), lessons = all.filter((f) => f.endsWith('.md') && (f.includes(`${sep}lessons${sep}`) || f.includes(`${sep}content${sep}modules${sep}`)))
      if (!lessons.length) return all.map((f) => relative(join(root, ws.slug), f)).join('\n')
      return lessons.map((f) => {
        const body = readFileSync(f, 'utf8').split('\n').find((l) => l.trim() && !l.startsWith('#')) ?? ''
        return `${relative(join(root, ws.slug), f)}\n  ${body.slice(0, 200)}`
      }).join('\n')
    },
  },
  search: {
    description: 'Case-insensitive search across a workspace\'s lessons, glossary, challenges, tickets, labs and research notes. Returns path:line matches.',
    inputSchema: { type: 'object', properties: { workspace: { type: 'string' }, query: { type: 'string' }, limit: { type: 'number' } }, required: ['workspace', 'query'] },
    run: ({ workspace: slug, query, limit = 40 }) => {
      const ws = workspace(slug)
      const q = String(query).toLowerCase()
      const hits = []
      for (const f of files(ws)) {
        const lines = readFileSync(f, 'utf8').split('\n')
        lines.forEach((l, i) => {
          if (hits.length < limit && l.toLowerCase().includes(q)) hits.push(`${relative(join(root, ws.slug), f)}:${i + 1}: ${l.trim().slice(0, 240)}`)
        })
      }
      return hits.length ? hits.join('\n') : `No match for "${query}".`
    },
  },
  read: {
    description: 'Read a workspace content file by the path that search or list_lessons returned. Supports a line offset and limit.',
    inputSchema: { type: 'object', properties: { workspace: { type: 'string' }, path: { type: 'string' }, offset: { type: 'number' }, limit: { type: 'number' } }, required: ['workspace', 'path'] },
    run: ({ workspace: slug, path, offset = 1, limit = 300 }) => {
      const lines = readFileSync(inside(workspace(slug), path), 'utf8').split('\n')
      const start = Math.max(1, offset)
      const part = lines.slice(start - 1, start - 1 + Math.min(limit, 600))
      const more = start - 1 + part.length < lines.length ? `\n… ${lines.length} lines in total; continue with offset ${start + part.length}` : ''
      return part.map((l, i) => `${start + i}\t${l}`).join('\n') + more
    },
  },
}
