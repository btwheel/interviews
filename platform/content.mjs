import * as z from 'zod/v4'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { courses, hasTrack, readTrack } from '../lib/courses.mjs'
import { COURSES } from '../lib/paths.mjs'
import { all, one, run, now, daysAgo } from './db.mjs'
import { publicUrl, readPage } from './net.mjs'

const words = (s) => s.split(/\s+/).filter(Boolean)
const text = (max, min = 1) => z.string().trim().min(min).max(max)
const link = z.url({ protocol: /^https?$/ }).max(600)
const level = z.enum(['junior', 'mid', 'senior'])

export const claim = z.object({
  text: text(400).describe('One factual statement that the lesson makes, in your own words.'),
  url: link.describe('The page that proves it. Prefer primary sources.'),
  evidence: text(300, 12).describe(
    '5 to 25 consecutive words copied exactly from that page. The server fetches the page and looks for them, now and on every later check.',
  ),
})
export const moduleSchema = z.object({
  title: text(90),
  summary: text(170),
  levels: z.array(level).min(1).describe('Who the module is for.'),
  sector: text(40).optional().describe('For example fintech, embedded or saas. Leave out for general content.'),
  lesson: text(20000, 1200).describe(
    'Markdown, starting at ## headings, without raw HTML. Explain the mechanism, the choices and the failures. Write it yourself; do not copy pages.',
  ),
  claims: z.array(claim).min(3).max(25),
  keywords: z
    .array(
      z.object({ term: text(80), meaning: text(300), say: text(300).describe('A sentence a candidate could say.') }),
    )
    .min(3)
    .max(15),
  questions: z
    .array(
      z.object({
        q: text(400),
        level,
        answer: text(2500, 80),
        followups: z.array(text(300)).max(5),
        redflags: z.array(text(300)).max(5),
      }),
    )
    .min(3)
    .max(15),
  quiz: z
    .array(
      z.object({
        q: text(400),
        options: z.array(text(250)).length(4),
        answer: z.int().min(0).max(3).describe('Index of the right option.'),
        explain: text(500),
      }),
    )
    .max(10)
    .default([]),
  resources: z
    .array(z.object({ title: text(150), url: link, why: text(250) }))
    .min(2)
    .max(12),
})

export const guideSchema = z.object({
  field: text(80).describe('The field to enter, for example Embedded firmware or Payments.'),
  from: text(80).optional().describe('Where the reader comes from, as a kind of work. Never a person or a company.'),
  level,
  promise: text(300, 40).describe('What this field is paid to get right, in plain words.'),
  carries_over: z
    .array(
      z.object({
        you_know: text(200),
        here: text(300).describe('What it is called or looks like in this field.'),
        trap: text(300).describe('Where the old habit gives a wrong result.'),
      }),
    )
    .max(10)
    .default([]),
  mindset: z
    .array(
      z.object({
        idea: text(120),
        why: text(500, 60).describe('What happens to people, money or machines when it is ignored.'),
        instead_of: text(250).describe('The habit that newcomers bring.'),
      }),
    )
    .min(3)
    .max(8),
  methods: z
    .array(z.object({ name: text(100), use: text(400), limit: text(300).describe('When it is the wrong choice.') }))
    .min(3)
    .max(12),
  systems: z
    .array(
      z.object({
        system: text(120),
        parts: z.array(text(200)).min(2).max(8).describe('In the order that work or data passes through.'),
        first_version: text(400).describe('The smallest version that is honest to run.'),
        add_when: text(400).describe('The signal that justifies more.'),
        fails: text(400),
      }),
    )
    .min(2)
    .max(6),
  enough: z.object({
    own: z
      .array(text(200))
      .min(3)
      .max(10)
      .describe('Must be known without help, because a wrong AI answer looks right.'),
    look_up: z.array(text(200)).min(3).max(10),
    leave: z.array(text(200)).min(2).max(8).describe('Not needed to get the first job.'),
  }),
  keywords: z
    .array(
      z.object({
        term: text(80),
        meaning: text(300),
        say: text(300).describe('A sentence to say in an interview.'),
        ask: text(400).describe(
          'A request to an AI that uses the term, and gets a better answer because of it. Must contain the term, or the short form given in brackets after it.',
        ),
      }),
    )
    .min(10)
    .max(40),
  prompts: z
    .array(
      z.object({
        when: text(200),
        give: z.array(text(200)).min(1).max(8).describe('The context to paste.'),
        prompt: text(2500, 120).describe('Complete, with [brackets] where the reader fills something in.'),
        check: z.array(text(250)).min(2).max(8).describe('How to find out that the answer is wrong.'),
        yours: text(300).describe('The decision that stays with the person.'),
      }),
    )
    .min(4)
    .max(12),
  roadmap: z
    .array(
      z.object({
        step: text(120),
        learn: z.array(text(200)).min(1).max(8),
        make: text(400).describe('Something small and real to build or do.'),
        proof: text(300).describe('What it lets the reader show or say in an interview.'),
        done_when: text(300),
      }),
    )
    .min(4)
    .max(10),
  claims: z
    .array(claim)
    .min(5)
    .max(25)
    .describe('From at least 3 different pages, and spread over the parts of the guide, not one topic.'),
})

export const slugOf = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)

// Evidence is compared on letters and digits only, since markup and typography change quotes, dashes and spaces.
const plain = (s) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
export const hasEvidence = (page, evidence) => ` ${plain(page)} `.includes(` ${plain(evidence)} `)

const memo = new Map()
export function page(url) {
  const hit = memo.get(url)
  if (hit && Date.now() - hit.at < 10 * 60e3) return hit.p
  if (memo.size > 200) memo.delete(memo.keys().next().value)
  const p = readPage(url).catch((e) => ({ status: 0, text: '', error: e.message }))
  memo.set(url, { at: Date.now(), p })
  return p
}
// 401, 403 and 429 mean that the site refuses scripts, which says nothing about whether the page exists.
const refused = (s) => [401, 403, 429].includes(s)

async function pool(list, size, fn) {
  const out = [],
    queue = list.entries()
  await Promise.all(
    Array.from({ length: size }, async () => {
      for (const [i, x] of queue) out[i] = await fn(x)
    }),
  )
  return out
}
export { pool }

// With `recheck`, a site that is down for a while does not make a published module look outdated.
export async function checkClaims(claims, { recheck = false } = {}) {
  const problems = []
  await pool(claims, 4, async (c) => {
    const n = words(c.evidence).length
    const at = `Claim "${c.text.slice(0, 70)}"`
    if (n < 5 || n > 25) return problems.push(`${at}: evidence has ${n} words, use 5 to 25`)
    const p = await page(c.url)
    if (recheck && (p.status === 0 || p.status >= 500 || refused(p.status))) return
    if (p.status !== 200)
      return problems.push(
        `${at}: ${c.url} ${p.error ?? `answers ${p.status}`}${refused(p.status) ? '. The site refuses scripts, so use a source that can be checked' : ''}`,
      )
    if (!hasEvidence(p.text, c.evidence))
      problems.push(
        `${at}: the evidence text is not on ${c.url}. Copy it exactly, or drop the claim. Pages that need JavaScript cannot be checked`,
      )
  })
  return problems
}

const SECRET =
  /(-----BEGIN [A-Z ]*PRIVATE KEY|\bAKIA[0-9A-Z]{16}\b|\bgh[pousr]_[A-Za-z0-9]{30,}|\bsk-[A-Za-z0-9_-]{24,}|\bxox[abprs]-[\w-]{10,}|\bitv_[\w-]{30,})/
export async function checkModule(m, crawlPages = []) {
  const problems = []
  const prose = m.lesson.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '')
  const n = words(m.lesson).length
  if (n < 250) problems.push(`The lesson has ${n} words. Write at least 250`)
  if (!/^## /m.test(prose)) problems.push('The lesson has no ## heading')
  if (/<\/?[a-z][^>]*>/i.test(prose))
    problems.push('The lesson contains raw HTML. Use Markdown, and put code in code blocks')
  if (/\]\(\s*(?!https?:\/\/|#)/i.test(prose)) problems.push('A lesson link is not a full http or https address')
  if (SECRET.test(JSON.stringify(m)))
    problems.push('The module contains something that looks like a key or token. Remove it')
  if (new Set(m.claims.map((c) => new URL(c.url).href.split('#')[0])).size < 2)
    problems.push('All claims rest on one page. Use at least 2 pages')
  problems.push(...(await checkClaims(m.claims)))
  await pool(m.resources, 4, async (r) => {
    const p = await page(r.url)
    if (p.status !== 200 && !refused(p.status)) problems.push(`Resource ${r.url} ${p.error ?? `answers ${p.status}`}`)
  })
  const mine = plain(prose).split(' ')
  const sources = [
    ...crawlPages,
    ...(await Promise.all(
      [...new Set(m.claims.map((c) => c.url))].map(async (url) => ({ url, text: (await page(url)).text })),
    )),
  ]
  const grams = new Set()
  for (let i = 0; i + 20 <= mine.length; i++) grams.add(mine.slice(i, i + 20).join(' '))
  for (const s of new Map(sources.map((x) => [x.url, x])).values()) {
    const t = plain(s.text).split(' ')
    for (let i = 0; i + 20 <= t.length; i++)
      if (grams.has(t.slice(i, i + 20).join(' '))) {
        problems.push(
          `The lesson copies a passage from ${s.url}: "${t.slice(i, i + 12).join(' ')}...". Write it in your own words`,
        )
        break
      }
  }
  return problems
}

export async function checkGuide(g) {
  const problems = []
  if (SECRET.test(JSON.stringify(g)))
    problems.push('The guide contains something that looks like a key or token. Remove it')
  if (new Set(g.claims.map((c) => new URL(c.url).href.split('#')[0])).size < 3)
    problems.push('All claims rest on fewer than 3 pages. A guide to a whole field needs at least 3')
  for (const k of g.keywords)
    if (
      !k.term
        .split(/[()/]/)
        .map(plain)
        .some((form) => form && ` ${plain(k.ask)} `.includes(` ${form} `))
    )
      problems.push(`Keyword "${k.term}": the "ask" text does not use the term`)
  for (const p of g.prompts)
    if (!/\[[^\]]+\]/.test(p.prompt))
      problems.push(`Prompt "${p.when.slice(0, 60)}": mark with [brackets] what the reader fills in`)
  return [...problems, ...(await checkClaims(g.claims))]
}

export const packKey = (p) => `${p.handle}/${p.slug}`
const PACK = 'SELECT p.*, u.handle FROM packs p JOIN users u ON u.id = p.owner'
export const packByKey = (key) => {
  const [h, s] = String(key).split('/')
  return one(`${PACK} WHERE u.handle = ? AND p.slug = ?`, h, s ?? '')
}
export const ownPack = (user, slug) => {
  const p = one(`${PACK} WHERE p.owner = ? AND p.slug = ?`, user.id, String(slug).split('/').pop())
  if (!p) throw new Error(`You have no course "${slug}". my_content lists yours; create_course makes a new one.`)
  return p
}
export const publicPacks = () =>
  all(`${PACK} WHERE p.published IS NOT NULL AND p.hidden IS NULL ORDER BY p.published DESC`)
export const isPublicPack = (p) => p && p.published && !p.hidden
export const modulesOf = (p) => all('SELECT * FROM modules WHERE pack = ? ORDER BY position, id', p.id)
export function publicPack(p) {
  return {
    id: packKey(p),
    title: p.title,
    description: p.description,
    author: p.handle,
    published: p.published,
    community: true,
    guide: p.guide_live
      ? { ...JSON.parse(p.guide_live), outdated: p.guide_stale ? JSON.parse(p.guide_stale) : [] }
      : null,
    modules: modulesOf(p)
      .filter((m) => m.live)
      .map((m) => ({
        id: m.id,
        checked: m.checked,
        outdated: m.stale ? JSON.parse(m.stale) : [],
        ...JSON.parse(m.live),
      })),
  }
}
export const crawlPagesOf = (user) =>
  all(
    'SELECT p.url, p.text FROM pages p JOIN crawls c ON c.id = p.crawl WHERE c.owner = ? AND c.created > ? ORDER BY p.id DESC LIMIT 400',
    user.id,
    daysAgo(30),
  )

export function saveModule(pack, id, data, position) {
  run(
    `INSERT INTO modules (pack, id, position, draft, updated) VALUES (?, ?, coalesce(?, (SELECT coalesce(max(position), 0) + 1 FROM modules WHERE pack = ?)), ?, ?)
    ON CONFLICT(pack, id) DO UPDATE SET draft = excluded.draft, position = coalesce(?, position), updated = excluded.updated`,
    pack.id,
    id,
    position ?? null,
    pack.id,
    JSON.stringify(data),
    now(),
    position ?? null,
  )
}

export function coreModules() {
  return courses()
    .map((c) => c.slug)
    .filter(hasTrack)
    .flatMap((track) => {
      const dir = join(COURSES, track, 'content', 'modules')
      let titles = {}
      try {
        titles = Object.fromEntries(readTrack(track).modules.map((m) => [m.id, m.title]))
      } catch {
        /* Ids stand in for titles until the track file is complete. */
      }
      if (!existsSync(dir)) return []
      return readdirSync(dir)
        .filter((f) => f.endsWith('.json') && existsSync(join(dir, f.replace(/json$/, 'md'))))
        .flatMap((f) => {
          try {
            const id = f.slice(0, -5),
              raw = readFileSync(join(dir, f), 'utf8')
            return [
              {
                key: `${track}/${id}`,
                title: titles[id] ?? id,
                data: JSON.parse(raw),
                lesson: readFileSync(join(dir, `${id}.md`), 'utf8'),
                raw,
              },
            ]
          } catch {
            return []
          } // A file that another writer has half saved is picked up on the next read.
        })
    })
}
