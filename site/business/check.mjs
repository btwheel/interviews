// node site/business/check.mjs [--links] [--tr] [id ...]: shape and limits of every business guide. --links also checks that each source page contains its evidence.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { readPage } from '../../platform/net.mjs'
import { hasEvidence } from '../../platform/content.mjs'
import { all as roles } from '../roles/list.mjs'
import { all } from './list.mjs'

const args = process.argv.slice(2), wanted = args.filter((a) => !a.startsWith('--')), ids = wanted.length ? wanted : all
const problems = []
const read = (id, tr) => JSON.parse(readFileSync(join(import.meta.dirname, tr ? 'tr' : '', `${id}.json`), 'utf8'))
const count = (s) => s.split(/\s+/).filter(Boolean).length

// Turkish must have the same shape as English, so walk both together.
function same(at, a, b) {
  if (Array.isArray(a)) { if (!Array.isArray(b) || a.length !== b.length) return problems.push(`${at}: ${a.length} entries in English, ${b?.length} in Turkish`); return a.forEach((x, i) => same(`${at}.${i}`, x, b[i])) }
  if (a && typeof a === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b ?? {})])) same(`${at}.${k}`, a[k], b?.[k]); return }
  if (typeof a !== typeof b) return problems.push(`${at}: missing or extra in Turkish`)
  if ((/\.(id|url|evidence)$/.test(at) || /\.jobs\.\d+$/.test(at)) && a !== b) problems.push(`${at}: must stay as in English`)
  if (typeof a === 'string' && a.length > 60 && a === b && !/evidence|url|sources/.test(at)) problems.push(`${at}: not translated`)
}

function check(id, b, tr) {
  const at = tr ? `tr/${id}` : id
  const text = (k, x, min, max) => {
    if (typeof x !== 'string' || !x.trim()) return problems.push(`${at}.${k}: missing`)
    const n = count(x)
    if (!tr && (n < min || n > max)) problems.push(`${at}.${k}: ${n} words, needs ${min} to ${max}`)
    if (/[—–→]| - /.test(x)) problems.push(`${at}.${k}: no dashes or arrows as punctuation`)
    const filler = !tr && x.match(/\b(delve|leverage|robust|seamless|game.changer|crucial|landscape|synergy|holistic|revolution\w*|unlock\w*)\b/i)
    if (filler) problems.push(`${at}.${k}: filler word "${filler[0]}"`)
  }
  const chars = (k, x, max) => { if (typeof x !== 'string' || !x.trim()) return problems.push(`${at}.${k}: missing`); if (x.length > max) problems.push(`${at}.${k}: ${x.length} characters, at most ${max}`) }
  const list = (k, x, min, max, each) => { if (!Array.isArray(x) || x.length < min || x.length > max) return problems.push(`${at}.${k}: ${x?.length ?? 'no'} entries, needs ${min} to ${max}`); x.forEach((v, i) => each(`${k}.${i}`, v)) }
  if (b.id !== id) problems.push(`${at}.id: is ${b.id}`)
  chars('title', b.title, 40); chars('line', b.line, 110)
  text('sell', b.sell, 40, 80); text('now', b.now, 40, 90)
  list('fit.good', b.fit?.good, 3, 3, (k, x) => text(k, x, 4, 30))
  list('fit.bad', b.fit?.bad, 2, 3, (k, x) => text(k, x, 4, 30))
  text('money.how', b.money?.how, 20, 90); text('money.first', b.money?.first, 10, 60)
  list('test.do', b.test?.do, 4, 5, (k, x) => text(k, x, 8, 60))
  text('test.pass', b.test?.pass, 8, 45); text('test.stop', b.test?.stop, 8, 45)
  list('steps', b.steps, 6, 6, (k, x) => { text(`${k}.title`, x.title, 1, 8); text(`${k}.do`, x.do, 10, 55); text(`${k}.ai`, x.ai, 6, 40); text(`${k}.you`, x.you, 5, 40) })
  list('trust', b.trust, 3, 3, (k, x) => { text(`${k}.title`, x.title, 1, 8); text(`${k}.how`, x.how, 10, 55) })
  list('numbers', b.numbers, 3, 4, (k, x) => { text(`${k}.name`, x.name, 1, 7); text(`${k}.how`, x.how, 4, 30); text(`${k}.trap`, x.trap, 7, 35) })
  list('words', b.words, 8, 8, (k, x) => { text(`${k}.term`, x.term, 1, 6); text(`${k}.meaning`, x.meaning, 6, 32) })
  list('risks', b.risks, 3, 4, (k, x) => { text(`${k}.title`, x.title, 1, 9); text(`${k}.how`, x.how, 10, 50) })
  text('ai.helps', b.ai?.helps, 15, 60); text('ai.breaks', b.ai?.breaks, 15, 60); text('ai.prompt', b.ai?.prompt, 80, 220)
  if (!/\[[^\]]+\]/.test(b.ai?.prompt ?? '')) problems.push(`${at}.ai.prompt: needs [brackets] to fill in`)
  list('ai.check', b.ai?.check, 3, 4, (k, x) => text(k, x, 7, 32))
  text('law', b.law, 30, 80)
  list('jobs', b.jobs, 2, 5, (k, x) => { if (!roles.includes(x)) problems.push(`${at}.${k}: no role "${x}" in site/roles/list.mjs`) })
  list('sources', b.sources, 3, 5, (k, x) => {
    text(`${k}.title`, x.title, 1, 20); text(`${k}.why`, x.why, 7, 30)
    if (!/^https:\/\//.test(x.url ?? '')) problems.push(`${at}.${k}.url: https only`)
    const n = count(x.evidence ?? '')
    if (n < 5 || n > 20) problems.push(`${at}.${k}.evidence: ${n} words, needs 5 to 20`)
  })
}

const pages = new Map()
const page = (url) => pages.get(url) ?? pages.set(url, readPage(url).catch((e) => ({ status: 0, text: '', error: e.message }))).get(url)

for (const id of ids) {
  let en
  try { en = read(id); check(id, en) } catch (e) { problems.push(`${id}: ${e.message}`); continue }
  if (args.includes('--tr') || existsSync(join(import.meta.dirname, 'tr', `${id}.json`))) try { const t = read(id, true); check(id, t, true); same(`tr/${id}`, en, t) } catch (e) { problems.push(`tr/${id}: ${e.message}`) }
  if (args.includes('--links')) for (const s of en.sources ?? []) {
    const p = await page(s.url)
    if (!hasEvidence(p.text, s.evidence)) problems.push(`${id}: evidence is not on ${s.url} (${p.error ?? `status ${p.status}`})`)
  }
}
console.log(problems.join('\n') || `${ids.length} business guides pass`)
process.exitCode = problems.length ? 1 : 0
