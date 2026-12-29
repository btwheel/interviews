// Turns the study content into static files: the texts under library/ and one small index. The public MCP server reads only these.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { districts } from '../site/company/town.mjs'
import { groups, hasBusiness, loadBusiness } from '../site/business.mjs'
import { hasRole, rolesNamed } from '../site/roles.mjs'
import { roles } from '../site/roles/list.mjs'
import { catalogue } from '../site/tracks.mjs'
import { files, workspaces } from '../tutor/library.mjs'

const root = resolve(import.meta.dirname, '..')
const WORDS = 70
const stop = new Set('the and for that you with this are not from your have can when what one they how who their which will each has was but use does all more than its out before into then them only other same without should would first about because where after also does it'.split(' '))
export const words = (s) => s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').match(/[\p{L}\p{N}][\p{L}\p{N}+#-]{2,30}/gu)?.filter((w) => !stop.has(w)) ?? []

const titleOf = (path, text) => {
  if (path.endsWith('.md')) return /^#\s+(.+)$/m.exec(text)?.[1]
  if (!path.endsWith('.json')) return
  const j = JSON.parse(text)
  return j.title ?? j.en?.name ?? j.name
}
const named = (slug) => {
  const f = join(root, slug, 'content', 'track.json')
  return existsSync(f) ? Object.fromEntries((JSON.parse(readFileSync(f, 'utf8')).modules ?? []).map((m) => [m.id, m.title])) : {}
}
const wanted = (path) => !/\.(visual|levels)\.json$|\/research\/|\.mjs$|\.py$|(^|\/)[A-Z]+\.md$/.test(path)
const pageOf = (slug, path) => {
  const [, tr, id] = /^(?:roles|business)\/(tr\/)?([\w-]+)\.json$/.exec(path) ?? []
  if (slug !== 'site') return `/${slug}/`
  return id ? `${tr ? '/tr' : ''}/${path.split('/')[0]}/${id}/` : '/company/'
}

export function buildLibrary(out) {
  const docs = workspaces().flatMap((ws) => { const names = named(ws.slug); return files(ws).map((f) => ({ ws, f, path: relative(join(root, ws.slug), f) })).filter((d) => wanted(d.path)).map(({ ws, f, path }) => {
    const text = readFileSync(f, 'utf8'), to = join(out, 'library', ws.slug, path)
    mkdirSync(dirname(to), { recursive: true })
    cpSync(f, to)
    const seen = new Map()
    for (const w of words(text)) seen.set(w, (seen.get(w) ?? 0) + 1)
    return { p: `${ws.slug}/${path}`, t: names[/modules\/([\w-]+)\./.exec(path)?.[1]] ?? titleOf(path, text) ?? path.replace(/^.*\/|\.\w+$/g, '').replaceAll('-', ' '), u: pageOf(ws.slug, path), seen }
  }) })
  const spread = new Map()
  for (const d of docs) for (const w of d.seen.keys()) spread.set(w, (spread.get(w) ?? 0) + 1)
  // A word counts more when it is frequent here and rare elsewhere, so the short list still finds the right lesson.
  for (const d of docs) {
    d.k = [...d.seen].map(([w, n]) => [w, (1 + Math.log(n)) * Math.log(docs.length / spread.get(w) + 1)]).sort((a, b) => b[1] - a[1]).slice(0, WORDS).map(([w]) => w).join(' ')
    delete d.seen
  }
  const index = {
    courses: workspaces().filter((w) => w.slug !== 'site').map((w) => ({ id: w.slug, title: catalogue[w.slug]?.title ?? w.title, about: w.summary })),
    jobs: Object.fromEntries(districts.map((d) => [d.en, rolesNamed(d.rooms.flatMap((r) => roles[r] ?? []).filter(hasRole), 'en')])),
    businesses: groups.map((g) => ({ group: g.en, businesses: g.ids.filter(hasBusiness).map((id) => { const b = loadBusiness(id, 'en'); return { id, title: b.title, about: b.line } }) })).filter((g) => g.businesses.length),
    departments: districts.flatMap((d) => d.rooms),
    docs,
  }
  const text = JSON.stringify(index)
  writeFileSync(join(out, 'library', 'index.json'), text)
  return { files: docs.length, index: text.length }
}
