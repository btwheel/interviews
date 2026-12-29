// The translations of the courses. Only the text goes out, so a translator cannot break code, links or structure.
//   node kit/tools/translate.mjs status  <language> <course>            lists the files with no translation, or with an old one
//   node kit/tools/translate.mjs extract <language> <course> <folder>   writes <folder>/<course>/<file>.json, one list of strings per file
//   node kit/tools/translate.mjs build   <language> <course> <folder>   reads <file>.<language>.json beside it and writes courses/<course>/content/<language>
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { LANGS, SOURCE } from '../../lib/locales.mjs'
import { COURSES } from '../../lib/paths.mjs'

const fixed = new Set([
  'id',
  'url',
  'level',
  'lang',
  'path',
  'code',
  'before',
  'starter',
  'solution',
  'logs',
  'exports',
  'kind',
  'icon',
  'severity',
  'verdict',
  'file',
  'at',
  'type',
  'term',
  'repo',
  'source',
  'company',
  'unit',
  'slug',
  'collected',
  'names',
  'modules',
  'skill',
  'accent',
])
const keepName = /^(skills|repos|market|rules|signals)\b/
const keepTitle = /(^|\.)(resources|media|sources)\./
export const translatable = (path) => {
  const keys = path.split('.'),
    last = [...keys].reverse().find((k) => !/^\d+$/.test(k))
  if (/^modules\.\d+\.(twist|title|summary)$/.test(path)) return true
  if (keys.some((k) => fixed.has(k)) && !/^different\.\d+\.code$/.test(path)) return false
  if (last === 'name' && keepName.test(path)) return false
  if (last === 'title' && keepTitle.test(path)) return false
  return !/^market\.quotes\./.test(path)
}
const walk = (v, visit, path = '') => {
  if (typeof v === 'string') return visit(path, v)
  if (Array.isArray(v)) return v.map((x, i) => walk(x, visit, `${path}.${i}`.replace(/^\./, '')))
  if (v && typeof v === 'object')
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, visit, path ? `${path}.${k}` : k)]))
  return v
}
const files = (track) =>
  ['', 'modules', 'sectors', 'simulations'].flatMap((d) => {
    const dir = join(COURSES, track, 'content', d)
    return existsSync(dir)
      ? readdirSync(dir)
          .filter((f) => /\.(json|md)$/.test(f) && f !== 'words.json')
          .map((f) => join(d, f))
      : []
  })
const load = (track, f) => {
  const s = readFileSync(join(COURSES, track, 'content', f), 'utf8')
  return f.endsWith('.md') ? s : JSON.parse(s)
}
// Lessons go out one section at a time, so a long file stays easy to check.
const parts = (f, body) => {
  if (f.endsWith('.md')) return body.split(/^(?=## )/m)
  const out = []
  walk(body, (path, text) => {
    if (text.trim() && (f !== 'track.json' || path !== 'title') && translatable(path)) out.push(text)
    return text
  })
  return out
}
const hash = (list) => createHash('sha1').update(JSON.stringify(list)).digest('hex').slice(0, 12)
// source.json remembers which English text each translation was made from.
const ledger = (track, lang) => join(COURSES, track, 'content', lang, 'source.json')
const seen = (track, lang) =>
  existsSync(ledger(track, lang)) ? JSON.parse(readFileSync(ledger(track, lang), 'utf8')) : {}
export const stale = (track, lang) => {
  const known = seen(track, lang)
  return files(track).filter((f) => known[f] !== hash(parts(f, load(track, f))))
}

const code = (s) => (s.match(/```[\s\S]*?```|`[^`\n]+`/g) ?? []).sort().join('\n')
const links = (s) => (s.match(/https?:\/\/[^\s)]+/g) ?? []).sort().join('\n')

const [cmd, lang, track, work] = process.argv[1] === import.meta.filename ? process.argv.slice(2) : []
if (process.argv[1] === import.meta.filename) {
  const others = LANGS.filter((code) => code !== SOURCE)
  const wrong = !['status', 'extract', 'build'].includes(cmd)
    ? 'Commands: status, extract, build'
    : !others.includes(lang)
      ? `Languages: ${others.join(', ')}. A new one starts in locales/languages.json`
      : !track || !existsSync(join(COURSES, track, 'content', 'track.json'))
        ? `No course "${track}" with a content/track.json`
        : cmd !== 'status' && !work
          ? 'Name a folder for the lists of strings'
          : ''
  if (wrong) {
    console.error(wrong)
    process.exit(1)
  }
}
if (cmd === 'status') console.log(stale(track, lang).join('\n') || 'All files are translated.')
if (cmd === 'extract') {
  for (const f of stale(track, lang)) {
    const out = join(work, track, `${f.replace(/\//g, '__')}.json`)
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, JSON.stringify(parts(f, load(track, f)), null, 1))
  }
  console.log(`${stale(track, lang).length} files`)
}
if (cmd === 'build') {
  const known = seen(track, lang)
  let bad = 0
  for (const f of files(track)) {
    const from = join(work, track, `${f.replace(/\//g, '__')}.${lang}.json`)
    if (!existsSync(from)) continue
    const body = load(track, f),
      en = parts(f, body)
    if (hash(JSON.parse(readFileSync(from.replace(`.${lang}.json`, '.json'), 'utf8'))) !== hash(en)) {
      bad++
      console.log(`${track}/${f}: English changed since extract`)
      continue
    }
    let translated
    try {
      translated = JSON.parse(readFileSync(from, 'utf8'))
    } catch (e) {
      bad++
      console.log(`${track}/${f}: not valid JSON, ${e.message}`)
      continue
    }
    const faults =
      translated.length !== en.length
        ? [`${translated.length} strings, expected ${en.length}`]
        : en.flatMap((s, i) => {
            const t = translated[i]
            if (typeof t !== 'string' || !t.trim()) return [`${i}: empty`]
            if (code(s) !== code(t)) return [`${i}: code changed`]
            if (links(s) !== links(t)) return [`${i}: links changed`]
            if (s === t && s.split(' ').length > 4) return [`${i}: not translated`]
            if (/[—–]/.test(t) && !/[—–]/.test(s)) return [`${i}: dash added`]
            return []
          })
    if (faults.length) {
      bad++
      console.log(`${track}/${f}: ${faults.slice(0, 12).join('; ')}`)
      continue
    }
    let i = 0
    const done = f.endsWith('.md')
      ? translated.join('')
      : JSON.stringify(
          walk(body, (path, text) =>
            text.trim() && (f !== 'track.json' || path !== 'title') && translatable(path) ? translated[i++] : text,
          ),
          null,
          2,
        ) + '\n'
    const out = join(COURSES, track, 'content', lang, f)
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, done)
    known[f] = hash(en)
  }
  mkdirSync(dirname(ledger(track, lang)), { recursive: true })
  writeFileSync(ledger(track, lang), JSON.stringify(known, null, 2) + '\n')
  console.log(`${stale(track, lang).length} files left, ${bad} rejected`)
}
