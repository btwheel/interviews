import { AGENT, get, publicUrl, readPage } from './net.mjs'
import { all, daysAgo, now, one, run } from './db.mjs'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const SKIP =
  /\.(png|jpe?g|gif|webp|avif|svg|ico|css|m?js|map|woff2?|ttf|mp[34]|webm|mov|zip|gz|tgz|dmg|exe|pdf|xml|rss|atom)$/i
const strip = (h) => h.replace(/^www\./, '')

export function parseRobots(text) {
  const groups = []
  let g = null,
    open = false
  for (const line of text.split('\n')) {
    const m = /^\s*([a-z-]+)\s*:\s*(.*?)\s*(#.*)?$/i.exec(line)
    if (!m) continue
    const k = m[1].toLowerCase(),
      v = m[2]
    if (k === 'user-agent') {
      if (!open) groups.push((g = { agents: [], rules: [], delay: 0 }))
      g.agents.push(v.toLowerCase())
      open = true
      continue
    }
    if (!g) continue
    if (k === 'allow' || k === 'disallow') {
      open = false
      if (v && v.length < 500 && v.split('*').length < 8) g.rules.push({ allow: k === 'allow', v })
    } else if (k === 'crawl-delay') {
      open = false
      g.delay = Number(v) || 0
    }
  }
  const me = AGENT.split('/')[0].toLowerCase()
  const mine = groups.filter((x) => x.agents.includes(me))
  const use = mine.length ? mine : groups.filter((x) => x.agents.includes('*'))
  const rules = use
    .flatMap((x) => x.rules)
    .map((r) => ({
      ...r,
      re: new RegExp(
        '^' +
          r.v
            .replace(/\*+/g, '*')
            .replace(/[.+?^{}()|[\]\\]/g, '\\$&')
            .replace(/\*/g, '.*')
            .replace(/\$(?!$)/g, '\\$'),
      ),
    }))
  return {
    delay: Math.max(0, ...use.map((x) => x.delay)),
    sitemaps: [...text.matchAll(/^\s*sitemap\s*:\s*(\S+)/gim)].map((m) => m[1]),
    allowed: (path) => {
      const hit = rules.filter((r) => r.re.test(path)).sort((a, b) => b.v.length - a.v.length || b.allow - a.allow)[0]
      return !hit || hit.allow
    },
  }
}

export async function robotsFor(origin) {
  const r = await get(`${origin}/robots.txt`)
  if (r.status >= 500) throw new Error(`robots.txt answers ${r.status}, so the crawl does not start`)
  return parseRobots(r.status === 200 && !/html/.test(r.type) ? r.body : '')
}

async function sitemapUrls(maps, ok) {
  const out = [],
    queue = [...maps],
    seen = new Set()
  while (queue.length && seen.size < 12 && out.length < 5000) {
    const u = queue.shift()
    if (seen.has(u)) continue
    seen.add(u)
    try {
      const r = await get(u, { allow: ok })
      if (r.status !== 200) continue
      const locs = [...r.body.matchAll(/<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]\s]+)/gi)].map((m) =>
        m[1].replace(/&amp;/g, '&'),
      )
      ;(/<sitemapindex/i.test(r.body) ? queue : out).push(...locs)
    } catch {
      continue
    }
  }
  return out
}

export function startCrawl(user, input, maxPages, focus = []) {
  const u = publicUrl(/^https?:\/\//i.test(input) ? input : `https://${input}`)
  if (one(`SELECT 1 FROM crawls WHERE owner = ? AND status = 'running'`, user.id))
    throw new Error('One of your crawls is still running. Wait for it, then start the next one.')
  if (one('SELECT count(*) n FROM crawls WHERE owner = ? AND created > ?', user.id, daysAgo(1)).n >= 20)
    throw new Error('Limit reached: 20 crawls in 24 hours.')
  const { lastInsertRowid } = run(
    `INSERT INTO crawls (owner, start, host, max_pages, status, created) VALUES (?, ?, ?, ?, 'running', ?)`,
    user.id,
    u.href,
    u.hostname,
    maxPages,
    now(),
  )
  const id = Number(lastInsertRowid)
  crawl(
    id,
    u,
    maxPages,
    focus.map((f) => f.toLowerCase()),
  ).then(
    (note) => finish(id, 'done', note),
    (e) => finish(id, 'failed', e.message),
  )
  return id
}
const finish = (id, status, note) =>
  run('UPDATE crawls SET status = ?, note = ?, finished = ? WHERE id = ?', status, note, now(), id)
export const recoverCrawls = () =>
  run(
    `UPDATE crawls SET status = 'interrupted', note = 'The server restarted. Pages read so far are kept.', finished = ? WHERE status = 'running'`,
    now(),
  )

async function crawl(id, start, max, focus) {
  // The first request settles http or https and www or not; robots.txt is then read from that origin.
  let robots = await robotsFor(start.origin)
  const first = await get(start.href, {
    allow: (u) =>
      strip(u.hostname) === strip(start.hostname) &&
      (u.origin !== start.origin || robots.allowed(u.pathname + u.search)),
  })
  const home = new URL(first.url)
  if (home.origin !== start.origin) robots = await robotsFor(home.origin)
  const ok = (u) => u.origin === home.origin && robots.allowed(u.pathname + u.search)
  if (!ok(home)) throw new Error('robots.txt does not allow this address')
  if (robots.delay > 30)
    throw new Error(`robots.txt asks for ${robots.delay} seconds between requests, which is too slow for a crawl here`)
  const wait = Math.max(400, robots.delay * 1000)
  // "/docs/" often redirects to "/docs/intro"; the section that was asked for stays the limit.
  const section = (p) => p.replace(/\/[^/]*\.[^/]*$/, '').replace(/\/$/, '')
  const within = (p, base) => p === base || p.startsWith(`${base}/`)
  const scope = within(home.pathname, section(start.pathname)) ? section(start.pathname) : section(home.pathname)

  const seen = new Set(),
    queue = []
  let skipped = 0
  const add = (href, depth) => {
    let u
    try {
      u = new URL(href)
      u.hash = ''
    } catch {
      return
    }
    for (const k of [...u.searchParams.keys()]) if (/^(utm_|ref$|fbclid|gclid)/.test(k)) u.searchParams.delete(k)
    if (u.origin !== home.origin || !within(u.pathname, scope) || SKIP.test(u.pathname) || seen.has(u.href)) return
    seen.add(u.href)
    if (!ok(u)) {
      skipped++
      return
    }
    const score = focus.filter((f) => decodeURIComponentSafe(u.pathname).toLowerCase().includes(f)).length
    queue.push({ url: u.href, depth, score })
  }
  add(home.href, 0)
  for (const u of await sitemapUrls(robots.sitemaps.length ? robots.sitemaps : [`${home.origin}/sitemap.xml`], ok))
    add(u, 1)

  let read = 0,
    empty = 0,
    failed = 0,
    tries = 0
  while (queue.length && read < max && tries < max * 2) {
    let best = 0
    for (let i = 1; i < queue.length; i++)
      if (
        queue[i].score > queue[best].score ||
        (queue[i].score === queue[best].score && queue[i].depth < queue[best].depth)
      )
        best = i
    const [job] = queue.splice(best, 1)
    tries++
    try {
      const p = await readPage(job.url, { allow: ok })
      if (p.status === 429 || p.status === 503) {
        failed++
        await sleep(Math.min(60, Number(p.headers['retry-after']) || 10) * 1000)
        if (failed > 5) break
        continue
      }
      if (p.status !== 200) failed++
      else {
        const thin = p.text.length < 200
        thin ? empty++ : read++
        run(
          'INSERT INTO pages (crawl, url, title, text, status, fetched) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING',
          id,
          p.url,
          p.title.slice(0, 300),
          p.text.slice(0, 200000),
          thin ? 'thin' : 'ok',
          now(),
        )
        if (job.depth < 6) for (const l of p.links) add(l, job.depth + 1)
      }
    } catch {
      failed++
    }
    await sleep(wait)
  }
  const parts = [`${read} pages read`]
  if (empty) parts.push(`${empty} pages had almost no text without JavaScript`)
  if (failed) parts.push(`${failed} failed`)
  if (skipped) parts.push(`${skipped} not allowed by robots.txt`)
  if (queue.length) parts.push(`${queue.length} known pages left unread`)
  if (read + empty === 1 && scope)
    parts.push(`nothing else is linked under ${scope}; crawl ${home.hostname} for the whole site`)
  return parts.join(', ')
}
const decodeURIComponentSafe = (s) => {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

export const crawlsOf = (user) =>
  all(
    'SELECT c.id, c.start, c.status, c.note, c.created, (SELECT count(*) FROM pages p WHERE p.crawl = c.id) pages FROM crawls c WHERE owner = ? ORDER BY id DESC LIMIT 30',
    user.id,
  )
