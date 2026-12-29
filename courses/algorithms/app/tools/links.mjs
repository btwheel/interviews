// Checks every external link of the given units (or all): LeetCode slugs via GraphQL, YouTube via oEmbed,
// Codewars via its API, everything else by HTTP status. Prints only failures.
import { readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { practiceUrl } from '../src/lib/urls.ts'

const dir = resolve(import.meta.dirname, '../src/content/units')
const only = process.argv.slice(2)
const files = readdirSync(dir).filter(
  (f) => f.endsWith('.ts') && (!only.length || only.includes(f.replace(/\.ts$/, ''))),
)
const UA = {
  'user-agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
}
const cache = new Map()

async function leetcode(slug) {
  const r = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: { 'content-type': 'application/json', referer: 'https://leetcode.com', ...UA },
    body: JSON.stringify({
      query: 'query q($s:String!){question(titleSlug:$s){title difficulty isPaidOnly}}',
      variables: { s: slug },
    }),
  })
  const q = (await r.json())?.data?.question
  if (!q) return 'no such LeetCode problem'
  if (q.isPaidOnly) return `premium only (${q.title})`
  return { title: q.title, difficulty: q.difficulty.toLowerCase() }
}
async function codewars(slug) {
  const r = await fetch(`https://www.codewars.com/api/v1/code-challenges/${slug}`, { headers: UA })
  return r.ok ? { title: (await r.json()).name } : `codewars ${r.status}`
}
async function youtube(url) {
  const r = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`, { headers: UA })
  return r.ok ? { title: (await r.json()).title } : `youtube ${r.status}`
}
async function http(url) {
  try {
    const r = await fetch(url, { headers: UA, redirect: 'follow', signal: AbortSignal.timeout(20000) })
    return r.ok ? {} : `HTTP ${r.status}`
  } catch (e) {
    return `fetch failed: ${e.cause?.code ?? e.message}`
  }
}
function check(key, fn) {
  if (!cache.has(key))
    cache.set(
      key,
      fn().catch((e) => `error ${e.message}`),
    )
  return cache.get(key)
}
function probe(site, slug, url) {
  if (site === 'LeetCode' && slug) return check('lc:' + slug, () => leetcode(slug))
  if (site === 'Codewars' && slug) return check('cw:' + slug, () => codewars(slug))
  if (/youtube\.com|youtu\.be/.test(url)) return check(url, () => youtube(url))
  return check(url, () => http(url))
}

let bad = 0
for (const f of files) {
  const u = (await import(join(dir, f))).unit
  const jobs = []
  for (const r of u.resources) jobs.push(['resource', r.title, probe('', '', r.url), r])
  for (const p of u.practice) jobs.push(['practice', p.title, probe(p.site, p.slug, practiceUrl(p)), p])
  for (const p of u.problems)
    if (p.source.site !== 'Classic')
      jobs.push(['source', p.title, probe(p.source.site, p.source.slug, practiceUrl(p.source)), p.source])
  for (const [kind, title, pr, item] of jobs) {
    const res = await pr
    if (typeof res === 'string') {
      bad++
      console.log(`${u.id} ${kind} "${title}" ${item.slug ?? item.url}: ${res}`)
    } else if (kind === 'practice' && res.difficulty && res.difficulty !== item.difficulty)
      console.log(`${u.id} practice "${title}": difficulty is ${res.difficulty}, file says ${item.difficulty}`)
  }
}
console.log(bad ? `${bad} broken links` : `links ok (${cache.size} checked)`)
process.exit(bad ? 1 : 0)
