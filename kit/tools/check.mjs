// Validates every track's content. With --links it also requests every URL. Usage: node kit/tools/check.mjs [--links] [--only id,id] [track]. --only takes module or simulation ids
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { courses, hasTrack } from '../../lib/courses.mjs'
import { COURSES } from '../../lib/paths.mjs'
import { runTests } from '../src/exec.ts'
import { readSim } from '../src/sim.ts'
import { LANGS, SOURCE, languageOf } from '../../lib/locales.mjs'
import { stale } from './translate.mjs'

const args = process.argv.slice(2)
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null
const named = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--only')
const tracks = named.length
  ? named
  : courses()
      .map((c) => c.slug)
      .filter(hasTrack)
const headings = [
  'The idea in one minute',
  'How it works',
  'Choices and trade-offs',
  'Where it breaks',
  'What AI gets wrong here',
  'In the interview',
]
const range = {
  'depth.cold': [4, 6],
  'depth.explain': [3, 5],
  'depth.lookup': [3, 5],
  deepen: [2, 3],
  keywords: [9, 12],
  'ai.context': [3, 5],
  'ai.why': [3, 4],
  'ai.checks': [5, 6],
  'ai.verify': [3, 5],
  'ai.human': [2, 4],
  find: [3, 4],
  questions: [4, 4],
  resources: [4, 6],
}
const keys = {
  deepen: ['topic', 'why', 'url', 'source'],
  keywords: ['term', 'meaning', 'say'],
  find: ['need', 'how', 'url', 'source'],
  questions: ['q', 'level', 'listening', 'answer', 'followups', 'redflags'],
  resources: ['kind', 'title', 'url', 'source', 'why'],
}
const kinds = ['docs', 'article', 'video', 'course', 'book', 'repo']
const icons = [
  'app',
  'browser',
  'user',
  'server',
  'db',
  'queue',
  'cache',
  'lock',
  'check',
  'alert',
  'chart',
  'code',
  'doc',
  'ai',
  'clock',
  'branch',
  'search',
]
const simKinds = ['review', 'debug', 'performance', 'incident', 'algorithm', 'ai-review', 'design']
const words = (s) => s.split(/\s+/).filter(Boolean).length
const get = (o, p) => p.split('.').reduce((v, k) => v?.[k], o)
const problems = []
const urls = new Map()

const collect = (value, where) => {
  if (typeof value === 'string')
    for (const [u] of value.matchAll(/https?:\/\/[^\s)"'<>`\]]+/g)) urls.set(u.replace(/[.,;]$/, ''), where)
  else if (value && typeof value === 'object') for (const v of Object.values(value)) collect(v, where)
}

async function checkSim(slug, id, path, moduleIds) {
  const bad = (m) => problems.push(`${slug}/sim/${id}: ${m}`)
  let s
  try {
    s = readSim(JSON.parse(readFileSync(path, 'utf8')))
  } catch (e) {
    bad(e.message)
    return
  }
  if (s.id !== id) bad(`id is "${s.id}"`)
  if (!simKinds.includes(s.kind)) bad(`kind is ${s.kind}`)
  if (!['junior', 'mid', 'senior'].includes(s.level)) bad(`level is ${s.level}`)
  for (const k of ['title', 'minutes', 'from', 'brief', 'debrief']) if (!s[k]) bad(`no ${k}`)
  if (words(s.brief ?? '') > 60) bad(`brief has ${words(s.brief)} words`)
  if (!s.modules?.length || s.modules.some((m) => !moduleIds.includes(m))) bad(`modules ${s.modules}`)
  if (s.steps.length < 2 || s.steps.length > 5) bad(`${s.steps.length} steps`)
  if (s.steps.at(-1).type !== 'answer') bad('the last step must be an answer')
  for (const [i, x] of s.steps.entries()) {
    const at = `steps[${i}]`
    if (x.type === 'find') {
      if (x.issues.length < 2 || x.issues.length > 6) bad(`${at} has ${x.issues.length} issues`)
      for (const f of x.issues)
        if (!['blocker', 'major', 'minor'].includes(f.severity) || !f.why || !f.fix)
          bad(`${at} issue "${f.title}" is incomplete`)
    }
    if (x.type === 'choose') {
      if (
        x.options.length < 3 ||
        x.options.filter((o) => o.verdict === 'best').length !== 1 ||
        !x.options.some((o) => o.verdict === 'bad')
      )
        bad(`${at} needs 3+ options, one best and at least one bad`)
      const best = x.options.find((o) => o.verdict === 'best'),
        others = x.options.filter((o) => o !== best)
      if (best && others.every((o) => words(o.text) < words(best.text) * 0.75))
        bad(`${at} gives the best option away by its length`)
      if (x.options.some((o) => !o.why)) bad(`${at} option without why`)
    }
    if (x.type === 'fix') {
      const good = await runTests(x.solution, x.exports, x.tests),
        start = await runTests(x.starter, x.exports, x.tests)
      if (good.compileError) bad(`${at} solution: ${good.compileError}`)
      for (const r of good.results) if (!r.pass) bad(`${at} solution fails "${r.name}": ${r.error}`)
      if (start.compileError) bad(`${at} starter does not run: ${start.compileError}`)
      else if (start.results.every((r) => r.pass)) bad(`${at} starter already passes`)
      if (x.tests.length < 3 || !x.hints?.length || !x.note) bad(`${at} needs 3+ tests, hints and a note`)
    }
    if (x.type === 'answer' && (x.points.length < 3 || words(x.model) < 40 || words(x.model) > 130))
      bad(`${at} points or model answer (${words(x.model)} words)`)
  }
  if (/[\u2014\u{1F300}-\u{1FAFF}]/u.test(JSON.stringify(s))) bad('em dash or emoji')
  collect(s, `${slug}/sim/${id}`)
}

async function checkVisual(slug, id, path) {
  const bad = (m) => problems.push(`${slug}/${id}.visual: ${m}`)
  let v
  try {
    v = JSON.parse(readFileSync(path, 'utf8'))
  } catch (e) {
    bad(e.message)
    return
  }
  for (const [p, [min, max]] of Object.entries({
    know: [2, 4],
    learn: [3, 5],
    'why.useWhen': [3, 5],
    'flow.steps': [3, 5],
    cheat: [4, 6],
    media: [1, 4],
  })) {
    const n = get(v, p)?.length ?? 0
    if (n < min || n > max) bad(`${p} has ${n} items, expected ${min} to ${max}`)
  }
  for (const [p, max] of Object.entries({ oneLine: 22, 'why.problem': 32, 'why.fix': 32, remember: 24 })) {
    const n = words(get(v, p) ?? '')
    if (!n || n > max) bad(`${p} has ${n} words, at most ${max}`)
  }
  for (const s of v.flow?.steps ?? []) {
    if (!icons.includes(s.icon)) bad(`icon ${s.icon}`)
    if (words(s.note) > 16) bad(`flow note "${s.label}" is too long`)
  }
  for (const m of v.media ?? []) {
    if (!m.why || !m.source || !m.title) bad('media item is incomplete')
    if (args.includes('--links') && /youtu/.test(m.url)) {
      const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(m.url)}`).catch(
        () => null,
      )
      if (!r?.ok) bad(`video not found: ${m.url}`)
      else {
        const o = await r.json()
        if (o.title !== m.title || o.author_name !== m.source)
          bad(`video ${m.url} is really "${o.title}" by "${o.author_name}"`)
      }
    }
  }
  if (/[\u2014\u{1F300}-\u{1FAFF}]/u.test(JSON.stringify(v).replaceAll(/"title":"[^"]*"/g, ''))) bad('em dash or emoji')
  collect(v, `${slug}/${id}.visual`)
}

const levels = ['junior', 'mid', 'senior']
const sectorIds = ['saas', 'fintech', 'embedded', 'commerce', 'health', 'media', 'ai-products', 'devtools']
const load = (path, bad) => {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (e) {
    bad(e.message)
  }
}
const count = (v, spec, bad) => {
  for (const [p, [min, max]] of Object.entries(spec)) {
    const n = get(v, p)?.length ?? 0
    if (n < min || n > max) bad(`${p} has ${n} items, expected ${min} to ${max}`)
  }
}
const checkQuestions = (list, bad) => {
  for (const [i, q] of (list ?? []).entries()) {
    for (const k of keys.questions) if (!q[k]?.length) bad(`questions[${i}] has no ${k}`)
    if (!levels.includes(q.level)) bad(`questions[${i}].level is ${q.level}`)
    if (words(q.answer ?? '') < 80 || words(q.answer ?? '') > 185)
      bad(`questions[${i}].answer has ${words(q.answer ?? '')} words`)
  }
}
const clean = (v, bad) => {
  if (/[\u2014\u{1F300}-\u{1FAFF}]/u.test(JSON.stringify(v))) bad('em dash or emoji')
}

function checkLevels(slug, id, path, base) {
  const bad = (m) => problems.push(`${slug}/${id}.levels: ${m}`)
  const v = load(path, bad)
  if (!v) return
  const seen = new Set()
  for (const l of levels) {
    const x = v[l] ?? {}
    for (const k of ['bar', 'task', 'strong', 'trap']) if (!x[k]) bad(`${l} has no ${k}`)
    count(x, { know: [4, 6] }, (m) => bad(`${l}.${m}`))
    const n = words(x.strong ?? '')
    if (n < 60 || n > 130) bad(`${l}.strong has ${n} words`)
    if (words(x.bar ?? '') > 32) bad(`${l}.bar has ${words(x.bar)} words`)
    for (const k of x.know ?? []) {
      if (words(k) < 10 || words(k) > 45) bad(`${l}.know "${k.slice(0, 40)}" has ${words(k)} words`)
      if (seen.has(k)) bad(`${l} repeats "${k.slice(0, 40)}"`)
      seen.add(k)
    }
    if ([...base, ...(v.questions ?? [])].filter((q) => q.level === l).length < 2)
      bad(`fewer than 2 ${l} questions together with the module`)
  }
  checkQuestions(v.questions, bad)
  clean(v, bad)
  collect(v, `${slug}/${id}.levels`)
}

function checkSector(slug, id, path, moduleIds) {
  const bad = (m) => problems.push(`${slug}/sector/${id}: ${m}`)
  const v = load(path, bad)
  if (!v) return
  if (v.id !== id || !v.title || !v.summary) bad('id, title or summary')
  count(
    v,
    {
      different: [4, 6],
      rules: [2, 6],
      keywords: [10, 14],
      modules: [5, 8],
      scenarios: [3, 3],
      questions: [6, 6],
      resources: [4, 6],
      'design.requirements': [4, 7],
      'design.decisions': [4, 7],
      'design.failures': [3, 6],
      'design.tradeoffs': [2, 5],
      'ai.allowed': [2, 5],
      'ai.never': [2, 5],
      'ai.verify': [3, 6],
    },
    bad,
  )
  const need = {
    different: ['what', 'code'],
    rules: ['name', 'region', 'changes', 'url', 'source'],
    keywords: keys.keywords,
    modules: ['id', 'twist'],
    scenarios: ['level', 'prompt', 'strong', 'followups'],
    resources: ['title', 'url', 'source', 'why'],
  }
  for (const [p, ks] of Object.entries(need))
    for (const [i, x] of (v[p] ?? []).entries()) for (const k of ks) if (!x[k]?.length) bad(`${p}[${i}] has no ${k}`)
  for (const m of v.modules ?? []) if (!moduleIds.includes(m.id)) bad(`module ${m.id} does not exist`)
  for (const l of levels) {
    if (!v.scenarios?.some((x) => x.level === l)) bad(`no ${l} scenario`)
    if (v.questions?.filter((q) => q.level === l).length !== 2) bad(`needs two ${l} questions`)
  }
  if (!v.design?.prompt || words(v.ai?.prompt ?? '') < 60) bad('design.prompt or ai.prompt')
  checkQuestions(v.questions, bad)
  clean(v, bad)
  collect(v, `${slug}/sector/${id}`)
}

// Every keyword belongs to one category in words.json, so the word index never has a loose term.
function checkWords(slug, dir) {
  const bad = (m) => problems.push(`${slug}/words: ${m}`)
  const categories = load(join(dir, 'words.json'), bad)
  if (!categories) return
  const terms = new Set(
    ['modules', 'sectors']
      .map((d) => join(dir, d))
      .filter(existsSync)
      .flatMap((d) =>
        readdirSync(d)
          .filter((f) => /^[a-z0-9-]+\.json$/.test(f))
          .flatMap((f) => load(join(d, f), bad)?.keywords ?? []),
      )
      .map((k) => k.term.toLowerCase()),
  )
  const home = new Map()
  for (const c of categories) {
    if (!c.id || !c.title?.en || !icons.concat('layers', 'target', 'play', 'mic', 'book', 'comment').includes(c.icon))
      bad(`category "${c.id}" is incomplete`)
    for (const line of c.terms) {
      const names = line
        .toLowerCase()
        .split('|')
        .filter((n) => terms.has(n))
      if (!names.length) bad(`"${line}" is no keyword`)
      for (const n of names) {
        if (home.has(n)) bad(`"${n}" is in ${home.get(n)} and ${c.id}`)
        home.set(n, c.id)
      }
    }
  }
  for (const n of terms) if (!home.has(n)) bad(`"${n}" has no category`)
}

for (const slug of tracks) {
  const dir = join(COURSES, slug, 'content')
  const moduleIds = JSON.parse(readFileSync(join(dir, 'track.json'), 'utf8')).modules.map((m) => m.id)
  const simDir = join(dir, 'simulations')
  const simIds = existsSync(simDir)
    ? readdirSync(simDir)
        .filter((f) => f.endsWith('.json'))
        .map((f) => f.slice(0, -5))
    : []
  for (const id of simIds)
    if (!only || only.includes(id)) await checkSim(slug, id, join(simDir, `${id}.json`), moduleIds)
  for (const id of moduleIds)
    if (!only || only.includes(id)) {
      const path = join(dir, 'modules', `${id}.visual.json`)
      if (existsSync(path)) await checkVisual(slug, id, path)
      else problems.push(`${slug}/${id}: no visual file`)
      const layer = join(dir, 'modules', `${id}.levels.json`),
        base = load(join(dir, 'modules', `${id}.json`), (m) => problems.push(`${slug}/${id}: ${m}`))
      if (existsSync(layer)) checkLevels(slug, id, layer, base?.questions ?? [])
      else problems.push(`${slug}/${id}: no levels file`)
    }
  // A course for every sector, such as AI Fluency, has no sector files at all.
  if (existsSync(join(dir, 'sectors')))
    for (const id of sectorIds)
      if (!only || only.includes(id)) {
        const path = join(dir, 'sectors', `${id}.json`)
        if (existsSync(path)) checkSector(slug, id, path, moduleIds)
        else problems.push(`${slug}/sector/${id}: no file`)
      }
  if (!only) checkWords(slug, dir)
  const files = only ? only.filter((id) => moduleIds.includes(id)) : moduleIds
  if (!only) collect(JSON.parse(readFileSync(join(dir, 'track.json'), 'utf8')), `${slug}/track`)
  for (const id of files) {
    const at = `${slug}/${id}`
    const bad = (m) => problems.push(`${at}: ${m}`)
    const jsonPath = join(dir, 'modules', `${id}.json`),
      mdPath = join(dir, 'modules', `${id}.md`)
    if (!existsSync(jsonPath) || !existsSync(mdPath)) {
      bad('missing file')
      continue
    }
    let d
    try {
      d = JSON.parse(readFileSync(jsonPath, 'utf8'))
    } catch (e) {
      bad(`invalid JSON: ${e.message}`)
      continue
    }
    const md = readFileSync(mdPath, 'utf8')
    if (d.id !== id) bad(`id is "${d.id}"`)
    const found = [...md.replace(/```[\s\S]*?```/g, '').matchAll(/^## (.+)$/gm)].map((m) => m[1])
    if (found.join('|') !== headings.join('|')) bad(`headings are ${found.join(' | ')}`)
    const n = words(md)
    if (n < 600 || n > 1050) bad(`lesson has ${n} words`)
    if (!/^\|.*Choose it when/m.test(md)) bad('no "Choose it when" table column')
    if (!md.includes('```')) bad('no code or diagram block')
    if (d.summary?.length > 170) bad(`summary has ${d.summary.length} characters`)
    for (const [path, [min, max]] of Object.entries(range)) {
      const v = get(d, path)
      if (!Array.isArray(v) || v.length < min || v.length > max)
        bad(`${path} has ${v?.length} items, expected ${min} to ${max}`)
    }
    for (const [path, need] of Object.entries(keys))
      for (const [i, item] of (d[path] ?? []).entries())
        for (const k of need) if (item[k] === undefined || item[k] === '') bad(`${path}[${i}] has no ${k}`)
    for (const [i, q] of (d.questions ?? []).entries()) {
      if (words(q.answer ?? '') < 80 || words(q.answer ?? '') > 185)
        bad(`questions[${i}].answer has ${words(q.answer ?? '')} words`)
      if (!['junior', 'mid', 'senior'].includes(q.level)) bad(`questions[${i}].level is ${q.level}`)
    }
    for (const r of d.resources ?? []) if (!kinds.includes(r.kind)) bad(`resource kind ${r.kind}`)
    const strong = words(d.ai?.strong ?? '')
    if (strong < 80 || strong > 230) bad(`ai.strong has ${strong} words`)
    if (/[—\u{1F300}-\u{1FAFF}]/u.test(md + JSON.stringify(d))) bad('em dash or emoji')
    collect(d, at)
    collect(md, at)
  }
}

if (args.includes('--links')) {
  const ua = {
    'user-agent':
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
  }
  const queue = [...urls].filter(([u]) => !/localhost|127\.0\.0\.1|example\.(com|org)|\.example\b/.test(u))
  const blocked = []
  const worker = async () => {
    for (let job; (job = queue.shift());) {
      const [url, where] = job
      try {
        const r = await fetch(url, { headers: ua, redirect: 'follow', signal: AbortSignal.timeout(15000) })
        if ([401, 403, 429].includes(r.status)) blocked.push(`${where}: ${url} (${r.status})`)
        else if (!r.ok) problems.push(`${where}: ${url} HTTP ${r.status}`)
      } catch (e) {
        problems.push(`${where}: ${url} ${e.cause?.code ?? e.name}`)
      }
    }
  }
  await Promise.all(Array.from({ length: 12 }, worker))
  if (blocked.length) console.log(`Could not check, the site refuses scripts:\n${blocked.join('\n')}`)
}

if (!only)
  for (const lang of LANGS.filter((code) => code !== SOURCE))
    for (const t of tracks) {
      const old = stale(t, lang).length
      if (old)
        console.log(
          `${t}: ${old} files need a new ${languageOf(lang).english} version, see node kit/tools/translate.mjs status ${lang} ${t}`,
        )
    }
console.log(problems.length ? problems.join('\n') : 'content ok')
console.log(`${problems.length} problems, ${urls.size} links`)
process.exit(problems.length ? 1 : 0)
