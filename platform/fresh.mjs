import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { all, daysAgo, db, meta, now, one, run } from './db.mjs'
import { decode, get } from './net.mjs'
import { checkClaims, coreModules, pool } from './content.mjs'

const json = (f) => JSON.parse(readFileSync(join(import.meta.dirname, f), 'utf8'))
const watch = Object.entries(json('watch.json')).map(([module, terms]) => ({
  module,
  terms: terms.map((t) => new RegExp(`(?<![\\w-])(?:${t})(?![\\w-])`, 'i')),
}))
export const watchedModules = watch.map((w) => w.module)

const clean = (s = '') =>
  decode(decode(s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')).replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
const tag = (x, t) => new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`, 'i').exec(x)?.[1]

export function parseFeed(body, base) {
  if (/^\s*\{/.test(body))
    return (JSON.parse(body).hits ?? []).map((h) => ({
      url: h.url ?? `https://news.ycombinator.com/item?id=${h.objectID}`,
      title: clean(h.title),
      summary: `${h.points ?? 0} points on Hacker News`,
      date: h.created_at,
    }))
  return [...body.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map(([, , x]) => {
      const alt = [...x.matchAll(/<link\b([^>]*)>/gi)]
        .map((m) => m[1])
        .filter((a) => /href=/.test(a))
        .sort((a, b) => /rel=["']alternate/.test(b) - /rel=["']alternate/.test(a))[0]
      const href = clean(tag(x, 'link')) || decode(/href=["']([^"']+)/.exec(alt ?? '')?.[1] ?? '')
      let url = ''
      try {
        url = new URL(href, base).href
      } catch {
        /* An entry without a usable link is dropped below. */
      }
      return {
        url,
        title: clean(tag(x, 'title')),
        summary: clean(tag(x, 'description') ?? tag(x, 'summary') ?? tag(x, 'content')).slice(0, 600),
        date: clean(tag(x, 'pubDate') ?? tag(x, 'published') ?? tag(x, 'updated') ?? tag(x, 'dc:date')),
      }
    })
    .filter((i) => /^https?:/.test(i.url) && i.title)
}

function match(id, item) {
  run('DELETE FROM matches WHERE item = ?', id)
  for (const w of watch) {
    const inTitle = w.terms.filter((t) => t.test(item.title)).length
    const inBody = w.terms.filter((t) => t.test(item.summary)).length
    const score = inTitle * 3 + inBody
    if (score >= 2) run('INSERT INTO matches VALUES (?, ?, ?)', id, w.module, score)
  }
}

export function seedSources() {
  for (const s of json('sources.json'))
    if (!one('SELECT 1 FROM sources WHERE owner IS NULL AND url = ?', s.url))
      run('INSERT INTO sources (name, url, tier) VALUES (?, ?, ?)', s.name, s.url, s.tier)
}

export async function readSource(s) {
  const headers = { ...(s.etag && { 'if-none-match': s.etag }), ...(s.modified && { 'if-modified-since': s.modified }) }
  try {
    const r = await get(s.url, { headers })
    if (r.status === 304) {
      run('UPDATE sources SET checked = ?, error = NULL WHERE id = ?', now(), s.id)
      return 0
    }
    if (r.status !== 200) throw new Error(`answers ${r.status}`)
    const items = parseFeed(r.body, r.url)
    if (!items.length) throw new Error('no feed entries found')
    let added = 0
    db.exec('BEGIN')
    try {
      for (const i of items.slice(0, 60)) {
        const t = Date.parse(i.date)
        const published = new Date(Number.isNaN(t) ? Date.now() : Math.min(t, Date.now())).toISOString()
        if (published < daysAgo(180)) continue
        const res = run(
          'INSERT INTO items (source, url, title, summary, published, seen) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING',
          s.id,
          i.url,
          i.title.slice(0, 300),
          i.summary,
          published,
          now(),
        )
        if (res.changes) {
          added++
          match(Number(res.lastInsertRowid), i)
        }
      }
      run(
        'UPDATE sources SET checked = ?, error = NULL, etag = ?, modified = ? WHERE id = ?',
        now(),
        r.headers.etag ?? null,
        r.headers['last-modified'] ?? null,
        s.id,
      )
      db.exec('COMMIT')
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
    return added
  } catch (e) {
    run('UPDATE sources SET checked = ?, error = ? WHERE id = ?', now(), e.message, s.id)
    return 0
  }
}

const urlsIn = (s) =>
  new Set(
    [...s.matchAll(/https?:\/\/[^\s)"'<>`\]\\]+/g)]
      .map((m) => m[0].replace(/[.,;]$/, ''))
      .filter((u) => !/localhost|127\.0\.0\.1|example\.(com|org)/.test(u)),
  )

async function checkCore() {
  const mods = coreModules()
  for (const m of mods) {
    const h = createHash('sha256')
      .update(m.raw + m.lesson)
      .digest('hex')
    if (one('SELECT hash FROM reviews WHERE module = ?', m.key)?.hash !== h)
      run(
        'INSERT INTO reviews VALUES (?, ?, ?) ON CONFLICT(module) DO UPDATE SET hash = excluded.hash, at = excluded.at',
        m.key,
        h,
        now(),
      )
  }
  const where = new Map()
  for (const m of mods) for (const u of urlsIn(m.raw + m.lesson)) where.set(u, [...(where.get(u) ?? []), m.key])
  const dead = []
  await pool([...where.keys()], 8, async (u) => {
    let status
    for (let i = 0; i < 2 && status === undefined; i++)
      try {
        status = (await get(u)).status
      } catch (e) {
        if (i) status = e.message
      }
    if (status === 404 || status === 410 || typeof status === 'string')
      for (const k of where.get(u)) dead.push([k, u, String(status)])
  })
  run('DELETE FROM dead_links')
  for (const d of dead) run('INSERT INTO dead_links VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING', ...d, now())
  return { modules: mods.length, links: where.size, dead: dead.length }
}

async function checkCommunity() {
  const live = all(
    'SELECT m.pack, m.id, m.live FROM modules m JOIN packs p ON p.id = m.pack WHERE m.live IS NOT NULL AND p.published IS NOT NULL',
  )
  let stale = 0
  for (const m of live) {
    const problems = await checkClaims(JSON.parse(m.live).claims, { recheck: true })
    if (problems.length) stale++
    run(
      'UPDATE modules SET stale = ?, checked = ? WHERE pack = ? AND id = ?',
      problems.length ? JSON.stringify(problems) : null,
      now(),
      m.pack,
      m.id,
    )
  }
  const guides = all('SELECT id, guide_live FROM packs WHERE guide_live IS NOT NULL AND published IS NOT NULL')
  for (const g of guides) {
    const problems = await checkClaims(JSON.parse(g.guide_live).claims, { recheck: true })
    if (problems.length) stale++
    run('UPDATE packs SET guide_stale = ? WHERE id = ?', problems.length ? JSON.stringify(problems) : null, g.id)
  }
  return { checked: live.length + guides.length, stale }
}

let running
export const scan = () =>
  (running ??= (async () => {
    seedSources()
    const sources = all('SELECT * FROM sources')
    const added = (await pool(sources, 6, readSource)).reduce((a, b) => a + b, 0)
    const report = {
      at: now(),
      sources: sources.length,
      failing: all('SELECT name, error FROM sources WHERE error IS NOT NULL'),
      newItems: added,
      core: await checkCore(),
      community: await checkCommunity(),
    }
    meta.set('last_scan', JSON.stringify(report))
    return report
  })().finally(() => {
    running = undefined
  }))
export const lastScan = () => JSON.parse(meta.get('last_scan') ?? 'null')

export function news({ user, module, query, days = 30, limit = 25, signals = true }) {
  const rows = all(
    `SELECT i.id, i.title, i.url, i.summary, i.published, s.name source, s.tier, (SELECT group_concat(module, ', ') FROM matches m WHERE m.item = i.id) modules,
      (SELECT score FROM matches m WHERE m.item = i.id AND m.module = ?) score
    FROM items i JOIN sources s ON s.id = i.source WHERE (s.owner IS NULL OR s.owner = ?) AND i.published > ? ORDER BY i.published DESC`,
    module ?? '',
    user.id,
    daysAgo(days),
  )
  const q = query?.toLowerCase().split(/\s+/).filter(Boolean)
  return rows
    .filter(
      (r) =>
        (!module || r.score) &&
        (signals || r.tier !== 'signal') &&
        (!q || q.every((w) => `${r.title} ${r.summary}`.toLowerCase().includes(w))),
    )
    .slice(0, limit)
}

export function needs(user) {
  const written = new Map(all('SELECT module, at FROM reviews').map((r) => [r.module, r.at]))
  const dead = all('SELECT * FROM dead_links')
  const out = watch
    .map(({ module }) => {
      const at = written.get(module)
      const found = all(
        `SELECT i.title, i.url, i.published, s.name source, s.tier, m.score FROM matches m JOIN items i ON i.id = m.item JOIN sources s ON s.id = i.source
      WHERE m.module = ? AND s.owner IS NULL AND s.tier != 'signal' AND m.score >= 3 AND i.published > ? ORDER BY m.score DESC, s.tier, i.published DESC LIMIT 60`,
        module,
        at && at > daysAgo(90) ? new Date(Date.parse(at) - 30 * 864e5).toISOString() : daysAgo(90),
      )
      const links = dead.filter((d) => d.module === module)
      const reasons = []
      if (!at) reasons.push('not written yet')
      if (links.length) reasons.push(`${links.length} dead link${links.length > 1 ? 's' : ''}`)
      if (found.length)
        reasons.push(`${found.length} new source${found.length > 1 ? 's' : ''} to compare with the text`)
      return {
        module,
        reasons,
        links,
        sources: found.slice(0, 5),
        weight:
          (at ? 0 : 100) + links.length * 10 + found.filter((f) => f.tier === 'primary').length * 2 + found.length,
      }
    })
    .filter((n) => n.reasons.length)
    .sort((a, b) => b.weight - a.weight)

  const known = new Set(all('SELECT url FROM sources').map((s) => new URL(s.url).hostname.replace(/^www\./, '')))
  const count = new Map()
  for (const i of all(
    `SELECT DISTINCT i.url FROM items i JOIN sources s ON s.id = i.source WHERE s.tier = 'signal' AND EXISTS (SELECT 1 FROM matches m WHERE m.item = i.id)`,
  )) {
    const h = new URL(i.url).hostname.replace(/^www\./, '')
    if (
      !known.has(h) &&
      !/^(news\.ycombinator\.com|github\.com|youtube\.com|twitter\.com|x\.com|medium\.com|linkedin\.com|reddit\.com)$/.test(
        h,
      )
    )
      count.set(h, (count.get(h) ?? 0) + 1)
  }
  const candidates = [...count]
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([host, n]) => ({ host, mentions: n }))
  const mine = all(
    'SELECT p.slug, m.id, m.stale FROM modules m JOIN packs p ON p.id = m.pack WHERE p.owner = ? AND m.stale IS NOT NULL',
    user.id,
  ).map((m) => ({ module: `${m.slug}/${m.id}`, problems: JSON.parse(m.stale) }))
  mine.push(
    ...all('SELECT slug, guide_stale FROM packs WHERE owner = ? AND guide_stale IS NOT NULL', user.id).map((p) => ({
      guide: p.slug,
      problems: JSON.parse(p.guide_stale),
    })),
  )
  return { core: out, candidates, mine }
}
