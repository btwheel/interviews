// Turns the study content into static files: the texts under library/ and one small index. The public MCP server reads only these.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { groups } from '../guides/business/list.mjs'
import { districts } from '../guides/company/list.mjs'
import { courses, hasTrack, readTrack } from '../lib/courses.mjs'
import { hasBusiness, readGuide, rolesIn, rolesNamed } from '../lib/guides.mjs'
import { LANGS, SOURCE, localPath, messages } from '../lib/locales.mjs'
import { files, workspaces } from '../tutor/library.mjs'

const WORDS = 70
const stop = new Set(
  'the and for that you with this are not from your have can when what one they how who their which will each has was but use does all more than its out before into then them only other same without should would first about because where after also does it'.split(
    ' ',
  ),
)
export const words = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/ı/g, 'i')
    .match(/[\p{L}\p{N}][\p{L}\p{N}+#-]{2,30}/gu)
    ?.filter((w) => !stop.has(w)) ?? []

const titleOf = (path, text) => {
  if (path.endsWith('.md')) return /^#\s+(.+)$/m.exec(text)?.[1]
  if (!path.endsWith('.json')) return
  const { title, name } = JSON.parse(text)
  return title ?? name
}
const moduleTitles = (slug) =>
  hasTrack(slug) ? Object.fromEntries((readTrack(slug).modules ?? []).map((m) => [m.id, m.title])) : {}
const wanted = (path) => !/\.(visual|levels)\.json$|\/research\/|\.mjs$|\.py$|(^|\/)[A-Z]+\.md$/.test(path)
const pageOf = (slug, path) => {
  if (slug !== 'site') return `/${slug}/`
  const [kind, ...rest] = path.split('/'),
    lang = rest.length > 1 ? rest[0] : SOURCE,
    id = rest.at(-1).replace(/\.json$/, '')
  return localPath(kind === 'company' ? '/company/' : `/${kind}/${id}/`, LANGS.includes(lang) ? lang : SOURCE)
}

function copyTexts(out, ws) {
  const titles = moduleTitles(ws.slug)
  return files(ws)
    .map((file) => ({ file, path: relative(ws.dir, file) }))
    .filter(({ path }) => wanted(path))
    .map(({ file, path }) => {
      const text = readFileSync(file, 'utf8'),
        to = join(out, 'library', ws.slug, path)
      mkdirSync(dirname(to), { recursive: true })
      cpSync(file, to)
      const seen = new Map()
      for (const w of words(text)) seen.set(w, (seen.get(w) ?? 0) + 1)
      const title =
        titles[/modules\/([\w-]+)\./.exec(path)?.[1]] ??
        titleOf(path, text) ??
        path.replace(/^.*\/|\.\w+$/g, '').replaceAll('-', ' ')
      return { p: `${ws.slug}/${path}`, t: title, u: pageOf(ws.slug, path), seen }
    })
}

export function buildLibrary(out) {
  const docs = workspaces().flatMap((ws) => copyTexts(out, ws))
  const spread = new Map()
  for (const d of docs) for (const w of d.seen.keys()) spread.set(w, (spread.get(w) ?? 0) + 1)
  // A word counts more when it is frequent here and rare elsewhere, so the short list still finds the right lesson.
  for (const d of docs) {
    d.k = [...d.seen]
      .map(([w, n]) => [w, (1 + Math.log(n)) * Math.log(docs.length / spread.get(w) + 1)])
      .sort((a, b) => b[1] - a[1])
      .slice(0, WORDS)
      .map(([w]) => w)
      .join(' ')
    delete d.seen
  }
  const names = messages(SOURCE)
  const index = {
    courses: courses().map((c) => ({ id: c.slug, title: c.title, about: c.summary })),
    jobs: Object.fromEntries(districts.map((d) => [names.districts[d.id], rolesNamed(d.rooms.flatMap(rolesIn))])),
    businesses: groups
      .map((g) => ({
        group: names.businessGroups[g.id],
        businesses: g.ids.filter(hasBusiness).map((id) => {
          const { title, line } = readGuide('business', id)
          return { id, title, about: line }
        }),
      }))
      .filter((g) => g.businesses.length),
    departments: districts.flatMap((d) => d.rooms),
    docs,
  }
  const text = JSON.stringify(index)
  writeFileSync(join(out, 'library', 'index.json'), text)
  return { files: docs.length, index: text.length }
}
