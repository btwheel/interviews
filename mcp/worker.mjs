// The public MCP server: no session, no account, no database, no model. It reads static files, so a request costs almost nothing.
import languages from '../locales/languages.json' with { type: 'json' }
import { choose, fieldSteps, practice, weekSteps } from './methods.mjs'

const [SOURCE, ...translations] = languages.map(({ code }) => code)
const LANGS = languages.filter(({ draft }) => !draft).map(({ code }) => code)
// Guides keep their translations in <kind>/<language>/. A missing translation falls back to English.
const guidePaths = (kind, id, language) => [
  ...(language !== SOURCE && LANGS.includes(language) ? [`site/${kind}/${language}/${id}.json`] : []),
  `site/${kind}/${id}.json`,
]
const isTranslation = (path) =>
  path
    .split('/')
    .slice(1, -1)
    .some((folder) => translations.includes(folder))

const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']
const PAGE = 24_000
const instructions =
  'Free interview preparation for any job, and guides for people who want a business of their own. To practise an interview: start_interview. To choose or start a business: list_businesses, then start_business. For work that is not here: enter_field. For any topic: search, then read. Read the material before you answer, and give the page address when you point to it. Speak the language of the person.'
const text = (description, extra = {}) => ({ type: 'string', maxLength: 200, description, ...extra })
const plain = (s) => s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/ı/g, 'i')

let index
async function library(env, origin, path) {
  const res = await env.ASSETS.fetch(new URL(`/library/${path}`, origin))
  if (!res.ok) throw new Error(`No text at "${path}". Use search to find paths.`)
  return res
}
const catalogue = async (env, origin) => (index ??= await (await library(env, origin, 'index.json')).json())

async function read({ env, origin }, path, offset = 0) {
  if (!(await catalogue(env, origin)).docs.some((d) => d.p === path))
    throw new Error(`No text at "${path}". Use search to find paths.`)
  const all = await (await library(env, origin, path)).text(),
    part = all.slice(offset, offset + PAGE)
  return {
    path,
    text: part,
    ...(offset + PAGE < all.length
      ? { more: `Call read again with offset ${offset + PAGE}. The whole text has ${all.length} characters.` }
      : {}),
  }
}

function find(docs, query, limit) {
  const q = plain(query).match(/[\p{L}\p{N}+#-]{2,}/gu) ?? []
  return docs
    .map((d) => {
      const title = plain(`${d.t} ${d.p}`),
        keys = ` ${d.k} `
      const hits = q.filter((w) => title.includes(w) || keys.includes(` ${w}`))
      return {
        d,
        score:
          hits.length * 10 +
          hits.reduce((n, w) => n + (title.includes(w) ? 6 : 0) + (keys.includes(` ${w} `) ? 2 : 0), 0),
      }
    })
    .filter((x) => x.score)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ d }) => d)
}
const listed = (c, d) => ({ title: d.t, path: d.p, page: c.origin + d.u })

const tools = {
  start_interview: {
    title: 'Practise an interview',
    description:
      'Start here when someone wants to practise an interview or prepare for a job. Without an id it lists every interview. With an id it returns the material and how to run the interview.',
    input: {
      interview: text('An id from the list, for example data-analyst or backend.', { maxLength: 60 }),
      language: { type: 'string', enum: LANGS, description: 'Language of the job guide.' },
    },
    run: async (c, { interview, language }) => {
      const { courses, jobs, docs } = c.index
      if (!interview) return { courses, jobs, next: 'Ask which one they want, then call start_interview with its id.' }
      if (courses.some((x) => x.id === interview))
        return {
          interview,
          page: `${c.origin}/${interview}/`,
          texts: docs
            .filter((d) => d.p.startsWith(`${interview}/`) && !isTranslation(d.p))
            .map(({ p, t }) => ({ title: t, path: p })),
          next: 'Call read with the path of the topic you ask about.',
          method: practice,
        }
      const path = guidePaths('roles', interview, language).find((p) => docs.some((d) => d.p === p))
      if (!path)
        throw new Error(
          `No interview "${interview}". Call start_interview without an id for the list, or enter_field for new work.`,
        )
      return { interview, page: `${c.origin}/interviews/${interview}/`, guide: await read(c, path), method: practice }
    },
  },
  list_businesses: {
    title: 'List businesses for one person',
    description:
      'Start here when someone wants a business of their own or asks what they can do with AI. Lists the kinds of business one person can start, with the questions to ask before you recommend one.',
    input: {},
    run: (c) => ({ groups: c.index.businesses, method: choose }),
  },
  start_business: {
    title: 'Read a business guide',
    description:
      'Read the guide to one kind of business: what to sell, who it fits, the one week test, six steps with the part of AI and of the person, trust, money, risks, law and the prompt.',
    input: {
      business: text('An id from list_businesses.', { maxLength: 60 }),
      language: { type: 'string', enum: LANGS, description: 'Language of the guide.' },
    },
    required: ['business'],
    run: async (c, { business, language }) => {
      const path = guidePaths('business', business, language).find((p) => c.index.docs.some((d) => d.p === p))
      if (!path) throw new Error(`No business "${business}". Call list_businesses for the ids.`)
      return { page: `${c.origin}/business/${business}/`, guide: await read(c, path), method: weekSteps }
    },
  },
  enter_field: {
    title: 'Enter a new field',
    description:
      'Start here when someone wants to change jobs or move into a field they have never worked in, also when the field is not on this site. Returns what is here for it and how to build a guide with them.',
    input: { field: text('The field or job they want to enter.', { maxLength: 80 }) },
    required: ['field'],
    run: (c, { field }) => ({
      field,
      already_here: find(
        c.index.docs.filter((d) => !isTranslation(d.p)),
        field,
        10,
      ).map((d) => listed(c, d)),
      method: fieldSteps
        .replace(
          /4\. Build the guide and save it with save_guide\./,
          '4. Build the guide in this conversation, and give it as a document they can keep.',
        )
        .replace(/, or call crawl_domain for a site/, '')
        .replace(/The guide is private and usable at once\. Then work/, 'Then work')
        .replace(
          /\n6\. If they want[^\n]*/,
          `\n6. To share the guide with others, they can add it to the open source project. The page ${c.origin}/ai/ shows how.`,
        ),
    }),
  },
  search: {
    title: 'Search the lessons and guides',
    description: 'Search all lessons, job guides, business guides and departments by topic. Returns paths for read.',
    input: {
      query: text('A few words, for example "cache invalidation" or "pricing".'),
      limit: { type: 'integer', minimum: 1, maximum: 30, description: 'How many results. The default is 10.' },
    },
    required: ['query'],
    run: (c, { query, limit = 10 }) => {
      const hits = find(c.index.docs, query, Math.min(30, Math.max(1, limit)))
      return hits.length
        ? hits.map((d) => listed(c, d))
        : `Nothing about "${query}". Try one shorter word, or enter_field for a new field.`
    },
  },
  read: {
    title: 'Read a lesson or guide',
    description: 'Read one text by the path that search or start_interview returned.',
    input: {
      path: text('For example backend/content/modules/caching.md.'),
      offset: { type: 'integer', minimum: 0, description: 'Where to continue in a long text.' },
    },
    required: ['path'],
    run: (c, { path, offset = 0 }) => read(c, path, Math.max(0, offset)),
  },
}

const prompts = {
  practise: {
    description: 'Practise a job interview, one question at a time',
    args: [['job', 'The job you want']],
    say: ({ job }) =>
      `Use start_interview and interview me for this job: ${job || 'ask me which one'}. Ask one question at a time. After each answer tell me what was strong, what was missing and what to read next.`,
  },
  my_business: {
    description: 'Find a business that fits you, and test it in one week',
    args: [],
    say: () =>
      'Use list_businesses. Ask me about my work, my people, my time and my money, one question at a time. Then name two that fit me and one to avoid, and plan a one week test for the best one with start_business.',
  },
  new_field: {
    description: 'Move into a field you do not know',
    args: [['field', 'The field you want to enter']],
    say: ({ field }) =>
      `Use enter_field for ${field || 'the field I name'}. Ask what I do now, then teach me how people in that field think, which words they use and what I must be able to do. End with one thing I can make this week.`,
  },
}

const schema = (t) => ({
  type: 'object',
  properties: t.input,
  ...(t.required ? { required: t.required } : {}),
  additionalProperties: false,
})
function wrong(t, args) {
  for (const k of t.required ?? []) if (args[k] === undefined) return `"${k}" is missing.`
  for (const [k, v] of Object.entries(args)) {
    const s = t.input[k]
    if (!s) return `"${k}" is not a parameter.`
    if (s.type === 'integer' ? !Number.isInteger(v) : typeof v !== 'string')
      return `"${k}" must be ${s.type === 'integer' ? 'a whole number' : 'text'}.`
    if (s.maxLength && v.length > s.maxLength) return `"${k}" is longer than ${s.maxLength} characters.`
    if (s.enum && !s.enum.includes(v)) return `"${k}" must be one of: ${s.enum.join(', ')}.`
  }
}

async function answer({ method, params = {} }, env, origin) {
  if (method === 'initialize')
    return {
      protocolVersion: VERSIONS.includes(params.protocolVersion) ? params.protocolVersion : VERSIONS[0],
      capabilities: { tools: {}, prompts: {} },
      serverInfo: { name: 'break-the-wheel', title: 'Break the Wheel', version: '1.0.0' },
      instructions,
    }
  if (method === 'ping') return {}
  if (method === 'tools/list')
    return {
      tools: Object.entries(tools).map(([name, t]) => ({
        name,
        title: t.title,
        description: t.description,
        inputSchema: schema(t),
        annotations: { title: t.title, readOnlyHint: true, openWorldHint: false },
      })),
    }
  if (method === 'prompts/list')
    return {
      prompts: Object.entries(prompts).map(([name, p]) => ({
        name,
        description: p.description,
        arguments: p.args.map(([n, d]) => ({ name: n, description: d, required: false })),
      })),
    }
  if (method === 'prompts/get' && Object.hasOwn(prompts, params.name))
    return {
      description: prompts[params.name].description,
      messages: [{ role: 'user', content: { type: 'text', text: prompts[params.name].say(params.arguments ?? {}) } }],
    }
  if (method === 'tools/call' && Object.hasOwn(tools, params.name)) {
    const t = tools[params.name],
      args = params.arguments ?? {}
    try {
      const problem = wrong(t, args)
      if (problem) throw new Error(problem)
      const out = await t.run({ env, origin, index: await catalogue(env, origin) }, args)
      return { content: [{ type: 'text', text: typeof out === 'string' ? out : JSON.stringify(out) }] }
    } catch (e) {
      return { content: [{ type: 'text', text: e.message }], isError: true }
    }
  }
}

const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers':
    'content-type, accept, authorization, mcp-protocol-version, mcp-session-id, last-event-id',
  'access-control-allow-methods': 'POST, OPTIONS',
}
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...cors } })
const refuse = (code, message, status = 400) => json({ jsonrpc: '2.0', id: null, error: { code, message } }, status)

export default {
  async fetch(req, env) {
    const { pathname, origin } = new URL(req.url)
    if (pathname !== '/mcp') return env.ASSETS.fetch(req)
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    // A person who opens the address in a browser gets the page that explains it.
    if (req.method === 'GET' && req.headers.get('accept')?.includes('text/html'))
      return Response.redirect(`${origin}/interviews/#connect`, 302)
    if (req.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST, OPTIONS', ...cors } })
    if (Number(req.headers.get('content-length') ?? 0) > 65_536) return refuse(-32600, 'The request is too large.', 413)
    let msg
    try {
      msg = await req.json()
    } catch {
      return refuse(-32700, 'The request is not JSON.')
    }
    if (Array.isArray(msg) || msg?.jsonrpc !== '2.0') return refuse(-32600, 'Send one JSON-RPC 2.0 message.')
    if (msg.id === undefined || !msg.method) return new Response(null, { status: 202, headers: cors })
    const result = await answer(msg, env, origin)
    return json(
      result
        ? { jsonrpc: '2.0', id: msg.id, result }
        : {
            jsonrpc: '2.0',
            id: msg.id,
            error: { code: -32601, message: `Unknown method or name: ${msg.method} ${msg.params?.name ?? ''}`.trim() },
          },
    )
  },
}
