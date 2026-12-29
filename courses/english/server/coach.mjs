import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, resolve, delimiter } from 'node:path'
import { homedir } from 'node:os'

const here = resolve(import.meta.dirname)
const cacheDir = join(here, '..', 'cache')
const claudeBin = [...(process.env.PATH ?? '').split(delimiter), join(homedir(), '.local/bin'), '/opt/homebrew/bin']
  .map((d) => join(d, 'claude'))
  .find((p) => existsSync(p))

const syllabus = [
  ...readFileSync(join(here, '..', 'app/src/content/syllabus.ts'), 'utf8').matchAll(
    /\{ id: '([^']+)', level: '(\w\d)', title: (?:'([^']*)'|"([^"]*)")/g,
  ),
]
  .map((m) => `${m[1]} (${m[2]}): ${m[3] ?? m[4]}`)
  .join('\n')

const learner = `The learner is a Turkish native speaker, an adult software engineer, studying English for daily life, small talk, travel and work (meetings, standups, email, Slack). Explain in simple English; add a short Turkish note only where it really helps.`

const topicRule = `Map every grammar error to the closest topic id from this syllabus (or "vocabulary", "spelling", "punctuation", "style", "word-order" when no grammar topic fits):\n${syllabus}`

const errorItem = {
  type: 'object',
  properties: {
    original: { type: 'string' },
    correction: { type: 'string' },
    explanation: { type: 'string' },
    topic: { type: 'string' },
    severity: { type: 'string', enum: ['error', 'unnatural', 'style'] },
  },
  required: ['original', 'correction', 'explanation', 'topic', 'severity'],
}

const schemas = {
  writing: {
    type: 'object',
    properties: {
      level: { type: 'string', description: 'Estimated CEFR level of this text: A1, A2, B1, B2, C1 or C2' },
      scores: {
        type: 'object',
        properties: {
          task: { type: 'number' },
          organisation: { type: 'number' },
          vocabulary: { type: 'number' },
          grammar: { type: 'number' },
          tone: { type: 'number' },
        },
        required: ['task', 'organisation', 'vocabulary', 'grammar', 'tone'],
      },
      summary: { type: 'string' },
      strengths: { type: 'array', items: { type: 'string' } },
      errors: { type: 'array', items: errorItem },
      improved: {
        type: 'string',
        description:
          'The whole text rewritten as a strong answer at one level above the learner, same content and register',
      },
      phrases: {
        type: 'array',
        items: { type: 'string' },
        description: 'Useful phrases for this kind of message the learner should reuse',
      },
      next: { type: 'string', description: 'One concrete thing to practise next' },
    },
    required: ['level', 'scores', 'summary', 'strengths', 'errors', 'improved', 'phrases', 'next'],
  },
  feedback: {
    type: 'object',
    properties: {
      level: { type: 'string' },
      summary: { type: 'string' },
      strengths: { type: 'array', items: { type: 'string' } },
      errors: { type: 'array', items: errorItem },
      better: {
        type: 'array',
        items: {
          type: 'object',
          properties: { said: { type: 'string' }, natural: { type: 'string' } },
          required: ['said', 'natural'],
        },
      },
      next: { type: 'string' },
    },
    required: ['level', 'summary', 'strengths', 'errors', 'better', 'next'],
  },
  check: {
    type: 'object',
    properties: {
      correct: { type: 'boolean' },
      corrected: { type: 'string' },
      errors: { type: 'array', items: errorItem },
      comment: { type: 'string' },
    },
    required: ['correct', 'corrected', 'errors', 'comment'],
  },
}

const prompts = {
  writing: (b) => ({
    system: `You are an experienced English writing teacher and IELTS/Cambridge examiner. ${learner}\nScore each criterion from 0 to 5. List every real error in the text, quoting the original words exactly as written. Do not list things that are correct. ${topicRule}`,
    prompt: `Task (${b.level ?? 'B1'}, register: ${b.register ?? 'neutral'}):\n${b.task}\n\nThe learner's text:\n"""\n${String(b.text).slice(0, 8000)}\n"""`,
    model: 'sonnet',
    schema: schemas.writing,
  }),
  feedback: (b) => ({
    system: `You are an English speaking coach. ${learner}\nYou receive the learner's side of a spoken conversation (speech recognition output, so ignore missing punctuation and capital letters). Find real grammar and word-choice errors and unnatural phrasing; quote the learner's words exactly. ${topicRule}`,
    prompt: `Scenario: ${b.scenario}\n\nConversation:\n${String(b.transcript).slice(0, 12000)}`,
    model: 'sonnet',
    schema: schemas.feedback,
  }),
  check: (b) => ({
    system: `You check one sentence written by a learner practising a grammar point. ${learner}\nBe strict about grammar, relaxed about style. ${topicRule}`,
    prompt: `Grammar point: ${b.topic}\nInstruction: ${b.instruction}\nLearner's sentence: ${String(b.text).slice(0, 1000)}`,
    model: 'haiku',
    schema: schemas.check,
  }),
  chat: (b) => ({
    system: `You are a friendly native English speaker in a spoken role-play. ${learner}\nScenario: ${b.scenario}\nYour role: ${b.role}\nLearner level: ${b.level ?? 'B1'}.\nRules: stay in role; reply in 1-3 short spoken sentences at the learner's level; ask one follow-up question to keep them talking; no lists, no Markdown, no emoji; do not correct mistakes during the role-play (feedback comes later) unless the learner asks. If the learner writes in Turkish, answer in simple English and help them say it.`,
    prompt: String(b.message ?? '').slice(0, 4000) || 'Start the conversation with your first line.',
    model: 'haiku',
    stream: true,
  }),
  explain: (b) => ({
    system: `You are an English teacher. ${learner}\nExplain words and phrases in context. Format: the meaning in this sentence in simple English; the Turkish equivalent in bold; 2 more natural example sentences; common collocations; any pronunciation or usage trap. Under 120 words. Markdown.`,
    prompt: `Word or phrase: ${String(b.word).slice(0, 200)}\nSentence: ${String(b.sentence ?? '').slice(0, 1500)}${b.question ? `\nQuestion: ${String(b.question).slice(0, 500)}` : ''}`,
    model: 'haiku',
    stream: true,
  }),
}

function readBody(req) {
  return new Promise((ok, fail) => {
    let body = ''
    req.on('data', (c) => {
      body += c
      if (body.length > 64_000) req.destroy()
    })
    req.on('end', () => {
      try {
        ok(JSON.parse(body))
      } catch (e) {
        fail(e)
      }
    })
  })
}

function args({ system, prompt, model, schema, stream }, session) {
  const a = [
    '-p',
    prompt,
    '--model',
    process.env.ENGLISH_MODEL ?? model,
    '--setting-sources',
    '',
    '--strict-mcp-config',
    '--tools',
    '',
    '--system-prompt',
    system,
  ]
  if (schema) a.push('--output-format', 'json', '--json-schema', JSON.stringify(schema))
  if (stream) a.push('--output-format', 'stream-json', '--verbose', '--include-partial-messages')
  if (typeof session === 'string' && /^[0-9a-f-]{36}$/.test(session)) a.push('--resume', session)
  return a
}

function runJson(job, res) {
  const child = spawn(claudeBin, args(job), { cwd: here, stdio: ['ignore', 'pipe', 'pipe'] })
  let out = ''
  let err = ''
  child.stdout.on('data', (c) => (out += c))
  child.stderr.on('data', (c) => (err += c))
  child.on('close', () => {
    try {
      const r = JSON.parse(out)
      if (r.is_error) throw new Error(r.result || 'Claude returned an error')
      const data = r.structured_output ?? JSON.parse(String(r.result).replace(/^```(?:json)?\s*|\s*```$/g, ''))
      res.writeHead(200, { 'content-type': 'application/json' })
      res.end(JSON.stringify(data))
    } catch (e) {
      res.writeHead(502, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ error: err.trim().split('\n').slice(-2).join(' ') || e.message }))
    }
  })
}

function runStream(job, session, res) {
  res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' })
  const emit = (e) => res.write(`data: ${JSON.stringify(e)}\n\n`)
  const child = spawn(claudeBin, args(job, session), { cwd: here, stdio: ['ignore', 'pipe', 'pipe'] })
  let buf = ''
  let err = ''
  child.stdout.on('data', (chunk) => {
    buf += chunk
    let nl
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl)
      buf = buf.slice(nl + 1)
      let e
      try {
        e = JSON.parse(line)
      } catch {
        continue
      }
      if (e.type === 'system' && e.subtype === 'init') emit({ type: 'session', id: e.session_id })
      else if (
        e.type === 'stream_event' &&
        e.event?.type === 'content_block_delta' &&
        e.event.delta?.type === 'text_delta'
      )
        emit({ type: 'text', text: e.event.delta.text })
      else if (e.type === 'result') {
        if (e.is_error) emit({ type: 'error', message: e.result || 'Claude returned an error.' })
        emit({ type: 'done' })
      }
    }
  })
  child.stderr.on('data', (c) => (err += c))
  child.on('close', (code) => {
    if (code)
      emit({ type: 'error', message: err.trim().split('\n').slice(-2).join(' ') || `claude exited with code ${code}` })
    res.end()
  })
  res.on('close', () => child.exitCode === null && child.kill('SIGTERM'))
}

// Reading texts come from hosts without CORS headers, so the server fetches and caches them.
const READ_HOSTS = [
  'www.gutenberg.org',
  'gutenberg.org',
  'readstories-learnenglish.com',
  'breakingnewsenglish.com',
  'standardebooks.org',
]

async function proxy(url, res) {
  let u
  try {
    u = new URL(url)
  } catch {
    res.writeHead(400)
    return res.end('Bad URL')
  }
  if (u.protocol !== 'https:' || !READ_HOSTS.includes(u.hostname)) {
    res.writeHead(403)
    return res.end('Host not allowed')
  }
  mkdirSync(cacheDir, { recursive: true })
  const file = join(cacheDir, createHash('sha1').update(u.href).digest('hex'))
  const type = u.pathname.endsWith('.pdf')
    ? 'application/pdf'
    : u.pathname.endsWith('.epub')
      ? 'application/epub+zip'
      : 'text/plain; charset=utf-8'
  if (!existsSync(file)) {
    const r = await fetch(u, { redirect: 'follow', headers: { 'user-agent': 'english-studio/1.0 (personal reader)' } })
    if (!r.ok) {
      res.writeHead(502)
      return res.end(`Upstream ${r.status}`)
    }
    writeFileSync(file, Buffer.from(await r.arrayBuffer()))
  }
  res.writeHead(200, { 'content-type': type, 'cache-control': 'max-age=86400' })
  res.end(readFileSync(file))
}

const pending = new Map()

// Any video opened in the app gets timed lines; yt-dlp runs once per video and the result is cached.
function transcript(id, res) {
  if (!/^[\w-]{11}$/.test(id)) {
    res.writeHead(400)
    return res.end('Bad id')
  }
  const dir = join(cacheDir, 'transcripts')
  const file = join(dir, `${id}.json`)
  const send = () => {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'max-age=86400' })
    res.end(existsSync(file) ? readFileSync(file) : JSON.stringify({ auto: false, lines: [] }))
  }
  if (existsSync(file)) return send()
  if (!pending.has(id)) {
    const env = {
      ...process.env,
      PATH: [join(homedir(), '.local/bin'), '/opt/homebrew/bin', process.env.PATH].join(delimiter),
    }
    pending.set(
      id,
      new Promise((done) => {
        const child = spawn('python3', ['-I', join(here, '..', 'scripts', 'shadow_transcripts.py'), id, dir], {
          env,
          stdio: 'ignore',
        })
        const timer = setTimeout(() => child.kill('SIGTERM'), 90_000)
        child.on('close', () => {
          clearTimeout(timer)
          pending.delete(id)
          done()
        })
      }),
    )
  }
  pending.get(id).then(send)
}

export async function handleEnglish(req, res, path) {
  const sameOrigin = req.headers.origin === undefined || req.headers.origin === `http://${req.headers.host}`
  if (!sameOrigin || req.headers['x-english'] !== '1') {
    res.writeHead(403, { 'content-type': 'text/plain' })
    return res.end('Forbidden')
  }
  if (path === '/api/english/fetch')
    return proxy(new URL(req.url, 'http://x').searchParams.get('url') ?? '', res).catch((e) => {
      res.writeHead(502)
      res.end(String(e.message))
    })
  if (path === '/api/english/transcript')
    return transcript(new URL(req.url, 'http://x').searchParams.get('id') ?? '', res)
  if (path !== '/api/english/coach' || req.method !== 'POST') {
    res.writeHead(404)
    return res.end('Not found')
  }
  if (!claudeBin) {
    res.writeHead(503, { 'content-type': 'application/json' })
    return res.end(
      JSON.stringify({
        error:
          'The claude CLI was not found on this Mac. Install Claude Code and sign in, then restart the interview service.',
      }),
    )
  }
  let body
  try {
    body = await readBody(req)
  } catch {
    res.writeHead(400)
    return res.end('Bad JSON')
  }
  const make = prompts[body.mode]
  if (!make) {
    res.writeHead(400)
    return res.end('Unknown mode')
  }
  const job = make(body)
  return job.stream ? runStream(job, body.session, res) : runJson(job, res)
}
