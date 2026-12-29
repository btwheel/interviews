// node site/company/check.mjs [id ...]: checks the shape of every department and that each source page still contains its evidence.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { readPage } from '../../platform/net.mjs'
import { hasEvidence } from '../../platform/content.mjs'
import { districts } from './town.mjs'

const all = districts.flatMap((d) => d.rooms), wanted = process.argv.slice(2)
const problems = []
const list = (at, x, min, max) => { if (!Array.isArray(x) || x.length < min || x.length > max) problems.push(`${at}: needs ${min} to ${max} entries`); return Array.isArray(x) ? x : [] }
const text = (at, x, max) => { if (typeof x !== 'string' || !x.trim()) problems.push(`${at}: missing`); else { if (x.length > max) problems.push(`${at}: ${x.length} characters, at most ${max}`); if (/[—–→]| - /.test(x)) problems.push(`${at}: no dashes or arrows as punctuation`) } }

await Promise.all((wanted.length ? wanted : all).map(async (id) => {
  let d
  try { d = JSON.parse(readFileSync(join(import.meta.dirname, `${id}.json`), 'utf8')) } catch (e) { return problems.push(`${id}: ${e.message}`) }
  if (d.id !== id) problems.push(`${id}: id is ${d.id}`)
  for (const lang of ['en', 'tr']) {
    const r = d[lang] ?? {}, at = `${id}.${lang}`
    text(`${at}.name`, r.name, 26); text(`${at}.question`, r.question, 100); text(`${at}.blind`, r.blind, 260); text(`${at}.call`, r.call, 200); text(`${at}.prompt`, r.prompt, 1400)
    if ((r.prompt ?? '').length < 400 || !/\[[^\]]+\]/.test(r.prompt ?? '')) problems.push(`${at}.prompt: at least 400 characters, with [brackets] to fill in`)
    list(`${at}.own`, r.own, 4, 4).forEach((x, i) => text(`${at}.own ${i}`, x, 170))
    list(`${at}.start`, r.start, 3, 3).forEach((x, i) => text(`${at}.start ${i}`, x, 200))
    list(`${at}.check`, r.check, 3, 3).forEach((x, i) => text(`${at}.check ${i}`, x, 170))
    list(`${at}.words`, r.words, 8, 10).forEach((x, i) => { text(`${at}.words ${i}`, x.term, 60); text(`${at}.words ${i}`, x.meaning, 180) })
    list(`${at}.talk`, r.talk, 3, 3).forEach((x, i) => { text(`${at}.talk ${i}`, x.ask, 140); text(`${at}.talk ${i}`, x.listen, 180) })
  }
  if (d.en?.words?.length !== d.tr?.words?.length) problems.push(`${id}: word lists differ in length`)
  list(`${id}.links`, d.links, 3, 4).forEach((l) => { if (!all.includes(l.to) || l.to === id) problems.push(`${id}.links: unknown department ${l.to}`); text(`${id}.links ${l.to}`, l.en, 130); text(`${id}.links ${l.to}`, l.tr, 140) })
  await Promise.all(list(`${id}.sources`, d.sources, 1, 3).map(async (s) => {
    text(`${id}.sources`, s.title, 120)
    if ((s.evidence ?? '').split(' ').length < 5) return problems.push(`${id}: evidence is shorter than 5 words, ${s.url}`)
    try { const p = await readPage(s.url); if (!hasEvidence(p.text, s.evidence)) problems.push(`${id}: evidence is not on ${s.url} (status ${p.status})`) } catch (e) { problems.push(`${id}: ${s.url}: ${e.message}`) }
  }))
}))
console.log(problems.join('\n') || 'All departments pass')
process.exitCode = problems.length ? 1 : 0
