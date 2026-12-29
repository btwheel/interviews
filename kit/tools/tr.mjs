// Turkish content. Only the text goes out for translation, so a translator cannot break code, links or structure.
//   node tools/tr.mjs extract <track> <workdir>   writes <workdir>/<track>/<file>.json, one numbered list of strings per file
//   node tools/tr.mjs build <track> <workdir>     reads <file>.tr.json beside it and writes <track>/content/tr
//   node tools/tr.mjs status <track>              lists the files with no Turkish version, or with an old one
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '../..')
const fixed = new Set(['id', 'url', 'level', 'lang', 'path', 'code', 'before', 'starter', 'solution', 'logs', 'exports', 'kind', 'icon', 'severity', 'verdict', 'file', 'at', 'type', 'term', 'repo', 'source', 'company', 'unit', 'slug', 'collected', 'names', 'modules', 'skill', 'accent'])
const keepName = /^(skills|repos|market|rules|signals)\b/
const keepTitle = /(^|\.)(resources|media|sources)\./
export const translatable = (path) => {
  const keys = path.split('.'), last = [...keys].reverse().find((k) => !/^\d+$/.test(k))
  if (/^modules\.\d+\.(twist|title|summary)$/.test(path)) return true
  if (keys.some((k) => fixed.has(k)) && !/^different\.\d+\.code$/.test(path)) return false
  if (last === 'name' && keepName.test(path)) return false
  if (last === 'title' && keepTitle.test(path)) return false
  return !/^market\.quotes\./.test(path)
}
const walk = (v, visit, path = '') => {
  if (typeof v === 'string') return visit(path, v)
  if (Array.isArray(v)) return v.map((x, i) => walk(x, visit, `${path}.${i}`.replace(/^\./, '')))
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, visit, path ? `${path}.${k}` : k)]))
  return v
}
const files = (track) => ['', 'modules', 'sectors', 'simulations'].flatMap((d) => {
  const dir = join(root, track, 'content', d)
  return existsSync(dir) ? readdirSync(dir).filter((f) => /\.(json|md)$/.test(f) && f !== 'words.json').map((f) => join(d, f)) : []
})
const load = (track, f) => { const s = readFileSync(join(root, track, 'content', f), 'utf8'); return f.endsWith('.md') ? s : JSON.parse(s) }
// Lessons go out one section at a time, so a long file stays easy to check.
const parts = (f, body) => {
  if (f.endsWith('.md')) return body.split(/^(?=## )/m)
  const out = []
  walk(body, (path, text) => { if (text.trim() && (f !== 'track.json' || path !== 'title') && translatable(path)) out.push(text); return text })
  return out
}
const hash = (list) => createHash('sha1').update(JSON.stringify(list)).digest('hex').slice(0, 12)
const ledger = (track) => join(root, track, 'content/tr/source.json')
const seen = (track) => (existsSync(ledger(track)) ? JSON.parse(readFileSync(ledger(track), 'utf8')) : {})
export const stale = (track) => { const known = seen(track); return files(track).filter((f) => known[f] !== hash(parts(f, load(track, f)))) }

const code = (s) => (s.match(/```[\s\S]*?```|`[^`\n]+`/g) ?? []).sort().join('\n')
const links = (s) => (s.match(/https?:\/\/[^\s)]+/g) ?? []).sort().join('\n')

const [cmd, track, work] = process.argv[1] === import.meta.filename ? process.argv.slice(2) : []
if (cmd === 'status') console.log(stale(track).join('\n') || 'All files are translated.')
if (cmd === 'extract') {
  for (const f of stale(track)) {
    const out = join(work, track, `${f.replace(/\//g, '__')}.json`)
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, JSON.stringify(parts(f, load(track, f)), null, 1))
  }
  console.log(`${stale(track).length} files`)
}
if (cmd === 'build') {
  const known = seen(track)
  let bad = 0
  for (const f of files(track)) {
    const from = join(work, track, `${f.replace(/\//g, '__')}.tr.json`)
    if (!existsSync(from)) continue
    const body = load(track, f), en = parts(f, body)
    if (hash(JSON.parse(readFileSync(from.replace(/\.tr\.json$/, '.json'), 'utf8'))) !== hash(en)) { bad++; console.log(`${track}/${f}: English changed since extract`); continue }
    let tr
    try { tr = JSON.parse(readFileSync(from, 'utf8')) } catch (e) { bad++; console.log(`${track}/${f}: not valid JSON, ${e.message}`); continue }
    const faults = tr.length !== en.length ? [`${tr.length} strings, expected ${en.length}`] : en.flatMap((s, i) => {
      const t = tr[i]
      if (typeof t !== 'string' || !t.trim()) return [`${i}: empty`]
      if (code(s) !== code(t)) return [`${i}: code changed`]
      if (links(s) !== links(t)) return [`${i}: links changed`]
      if (s === t && s.split(' ').length > 4) return [`${i}: not translated`]
      if (/[—–]/.test(t) && !/[—–]/.test(s)) return [`${i}: dash added`]
      return []
    })
    if (faults.length) { bad++; console.log(`${track}/${f}: ${faults.slice(0, 12).join('; ')}`); continue }
    let i = 0
    const done = f.endsWith('.md') ? tr.join('') : JSON.stringify(walk(body, (path, text) => (text.trim() && (f !== 'track.json' || path !== 'title') && translatable(path) ? tr[i++] : text)), null, 2) + '\n'
    const out = join(root, track, 'content/tr', f)
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, done)
    known[f] = hash(en)
  }
  mkdirSync(dirname(ledger(track)), { recursive: true })
  writeFileSync(ledger(track), JSON.stringify(known, null, 2) + '\n')
  console.log(`${stale(track).length} files left, ${bad} rejected`)
}
