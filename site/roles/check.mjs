// node site/roles/check.mjs [--links] [--tr] [id ...]: shape and limits of every role guide. --links also checks that each source page contains its evidence.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { readPage } from '../../platform/net.mjs'
import { hasEvidence } from '../../platform/content.mjs'
import { all } from './list.mjs'
import { all as businesses } from '../business/list.mjs'

const args = process.argv.slice(2), wanted = args.filter((a) => !a.startsWith('--')), ids = wanted.length ? wanted : all
const problems = []
const read = (id, tr) => JSON.parse(readFileSync(join(import.meta.dirname, tr ? 'tr' : '', `${id}.json`), 'utf8'))
const count = (s) => s.split(/\s+/).filter(Boolean).length
const limits = { junior: [2, 3], mid: [3, 4], senior: [2, 3] }

// Turkish must have the same shape as English, so walk both together.
function same(at, a, b) {
  if (Array.isArray(a)) { if (!Array.isArray(b) || a.length !== b.length) return problems.push(`${at}: ${a.length} entries in English, ${b?.length} in Turkish`); return a.forEach((x, i) => same(`${at}.${i}`, x, b[i])) }
  if (a && typeof a === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b ?? {})])) same(`${at}.${k}`, a[k], b?.[k]); return }
  if (typeof a !== typeof b) return problems.push(`${at}: missing or extra in Turkish`)
  if (/\.(id|url|evidence|level|business\.\d+)$/.test(at) && a !== b) problems.push(`${at}: must stay as in English`)
  if (typeof a === 'string' && a.length > 60 && a === b && !/evidence|url|sources/.test(at)) problems.push(`${at}: not translated`)
}

function check(id, r, tr) {
  const at = tr ? `tr/${id}` : id
  const text = (k, x, min, max) => {
    if (typeof x !== 'string' || !x.trim()) return problems.push(`${at}.${k}: missing`)
    const n = count(x)
    if (!tr && (n < min || n > max)) problems.push(`${at}.${k}: ${n} words, needs ${min} to ${max}`)
    if (/[—–→]| - /.test(x)) problems.push(`${at}.${k}: no dashes or arrows as punctuation`)
    if (/\b(delve|leverage|robust|seamless|game.changer|crucial|landscape|synergy|holistic)\b/i.test(x) && !tr) problems.push(`${at}.${k}: filler word "${x.match(/\b(delve|leverage|robust|seamless|game.changer|crucial|landscape|synergy|holistic)\b/i)[0]}"`)
  }
  const list = (k, x, min, max, each) => { if (!Array.isArray(x) || x.length < min || x.length > max) return problems.push(`${at}.${k}: ${x?.length ?? 'no'} entries, needs ${min} to ${max}`); x.forEach((v, i) => each(`${k}.${i}`, v)) }
  if (r.id !== id) problems.push(`${at}.id: is ${r.id}`)
  text('title', r.title, 1, 5); text('line', r.line, 8, 22); text('real', r.real, 30, 60)
  list('also', r.also, 1, 4, (k, x) => text(k, x, 1, 6))
  for (const l of ['junior', 'mid', 'senior']) text(`levels.${l}`, r.levels?.[l], 18, 50)
  list('rounds', r.rounds, 4, 5, (k, x) => { text(`${k}.name`, x.name, 1, 7); text(`${k}.tests`, x.tests, 8, 35); text(`${k}.prepare`, x.prepare, 8, 40) })
  list('numbers', r.numbers, 4, 5, (k, x) => { text(`${k}.name`, x.name, 1, 7); text(`${k}.how`, x.how, 4, 30); text(`${k}.trap`, x.trap, 8, 35) })
  list('words', r.words, 10, 10, (k, x) => { text(`${k}.term`, x.term, 1, 6); text(`${k}.meaning`, x.meaning, 7, 32) })
  list('questions', r.questions, 9, 9, (k, x) => {
    text(`${k}.q`, x.q, 6, 45); text(`${k}.listening`, x.listening, 8, 35); text(`${k}.answer`, x.answer, 90, 170); text(`${k}.redflag`, x.redflag, 6, 32)
    list(`${k}.followups`, x.followups, 2, 2, (j, y) => text(j, y, 4, 30))
  })
  if (Array.isArray(r.questions)) for (const [l, [a, b]] of Object.entries(limits)) { const n = r.questions.filter((q) => q.level === l).length; if (n < a || n > b) problems.push(`${at}.questions: ${n} ${l}, needs ${a} to ${b}`) }
  const c = r.case ?? {}
  text('case.title', c.title, 2, 10); text('case.brief', c.brief, 35, 90); text('case.ask', c.ask, 8, 45); text('case.model', c.model, 120, 230); text('case.trap', c.trap, 12, 50)
  if (!(c.minutes >= 15 && c.minutes <= 60)) problems.push(`${at}.case.minutes: 15 to 60`)
  list('case.table.head', c.table?.head, 2, 6, (k, x) => text(k, x, 1, 7))
  list('case.table.rows', c.table?.rows, 3, 8, (k, x) => { if (x.length !== c.table.head.length) problems.push(`${at}.${k}: ${x.length} cells for ${c.table.head.length} columns`); if (x.some((v) => typeof v !== 'string')) problems.push(`${at}.${k}: cells must be strings`) })
  list('case.points', c.points, 5, 6, (k, x) => text(k, x, 6, 32))
  list('proof', r.proof, 3, 3, (k, x) => text(k, x, 12, 45))
  const ai = r.ai ?? {}
  text('ai.helps', ai.helps, 18, 55); text('ai.breaks', ai.breaks, 18, 55); text('ai.prompt', ai.prompt, 90, 220)
  if (!/\[[^\]]+\]/.test(ai.prompt ?? '')) problems.push(`${at}.ai.prompt: needs [brackets] to fill in`)
  list('ai.check', ai.check, 3, 3, (k, x) => text(k, x, 8, 32))
  list('ask', r.ask, 3, 3, (k, x) => { text(`${k}.q`, x.q, 6, 32); text(`${k}.why`, x.why, 8, 35) })
  list('plan', r.plan, 5, 5, (k, x) => text(k, x, 12, 45))
  const own = r.own ?? {}
  text('own.line', own.line, 8, 25); text('own.gap', own.gap, 10, 35); text('own.first', own.first, 8, 30)
  list('own.take', own.take, 3, 3, (k, x) => { text(`${k}.skill`, x.skill, 1, 6); text(`${k}.use`, x.use, 8, 30) })
  list('own.business', own.business, 1, 3, (k, x) => { if (!businesses.includes(x)) problems.push(`${at}.${k}: "${x}" is not in site/business/list.mjs`) })
  list('sources', r.sources, 3, 4, (k, x) => { text(`${k}.title`, x.title, 1, 20); text(`${k}.why`, x.why, 7, 30); if (!/^https:\/\//.test(x.url ?? '')) problems.push(`${at}.${k}.url: https only`); if (count(x.evidence ?? '') < 5) problems.push(`${at}.${k}.evidence: at least 5 words copied from the page`) })
}

for (const id of ids) {
  let en
  try { en = read(id); check(id, en) } catch (e) { problems.push(`${id}: ${e.message}`); continue }
  if (args.includes('--tr') || existsSync(join(import.meta.dirname, 'tr', `${id}.json`))) try { const t = read(id, true); check(id, t, true); same(`tr/${id}`, en, t) } catch (e) { problems.push(`tr/${id}: ${e.message}`) }
  if (args.includes('--links')) await Promise.all((en.sources ?? []).map(async (s) => {
    try { const p = await readPage(s.url); if (!hasEvidence(p.text, s.evidence)) problems.push(`${id}: evidence is not on ${s.url} (status ${p.status})`) } catch (e) { problems.push(`${id}: ${s.url}: ${e.message}`) }
  }))
}
console.log(problems.join('\n') || `${ids.length} role guides pass`)
process.exitCode = problems.length ? 1 : 0
