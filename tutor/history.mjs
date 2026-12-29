import {
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  readSync,
  closeSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'
import { ROOT as root } from '../lib/paths.mjs'

const store = join(import.meta.dirname, 'data')
// The claude CLI writes one transcript per chat here and deletes old ones, so each tutor chat is copied to our own store.
const transcripts = join(
  process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), '.claude'),
  'projects',
  root.replace(/[^a-zA-Z0-9]/g, '-'),
)
const ID = /^[0-9a-f-]{36}$/
const others = new Set()

// Other Claude Code sessions of this folder are private. Only a file that opens with a tutor prompt is a tutor chat.
function isTutor(file) {
  const fd = openSync(file, 'r')
  try {
    const head = Buffer.alloc(4096)
    return /"content":"Workspace: [a-z0-9-]+\\n\\n/.test(
      head.toString('utf8', 0, readSync(fd, head, 0, head.length, 0)),
    )
  } finally {
    closeSync(fd)
  }
}

function asked(text) {
  const [, workspace] = /^Workspace: ([a-z0-9-]+)\n/.exec(text) ?? []
  if (!workspace) return
  const quote = /\n\nText the learner selected on that page:\n"""\n([\s\S]*?)\n"""\n\nQuestion: /.exec(text)
  const start = quote ? quote.index + quote[0].length : text.indexOf('\n\nQuestion: ') + 12
  const page = /\n\nPage the learner is on: (.*) \([^\n]*\)\n/.exec(text)?.[1]
  return { workspace, message: { role: 'user', text: text.slice(start), quote: quote?.[1], page: page || undefined } }
}

function parse(file) {
  const messages = []
  let workspace, at
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    let e
    try {
      e = JSON.parse(line)
    } catch {
      continue
    }
    if (e.isSidechain || !e.message) continue
    const { content } = e.message
    if (e.type === 'user') {
      const q = asked(typeof content === 'string' ? content : content.map((b) => b.text ?? '').join(''))
      if (q) {
        workspace ??= q.workspace
        messages.push(q.message)
        at = e.timestamp
      }
    } else if (e.type === 'assistant' && messages.length) {
      const text = content
        .filter((b) => b.type === 'text')
        .map((b) => b.text)
        .join('')
      if (!text) continue
      const last = messages.at(-1)
      if (last.role === 'assistant') last.text += `\n\n${text}`
      else messages.push({ role: 'assistant', text })
      at = e.timestamp
    }
  }
  return messages.length ? { workspace, at, messages } : undefined
}

function sync() {
  mkdirSync(store, { recursive: true, mode: 0o700 })
  if (!existsSync(transcripts)) return
  for (const name of readdirSync(transcripts)) {
    const id = name.replace(/\.jsonl$/, '')
    if (id === name || !ID.test(id) || others.has(id)) continue
    const from = join(transcripts, name),
      to = join(store, `${id}.json`),
      size = statSync(from).size
    if (!size) continue
    if (!isTutor(from)) {
      others.add(id)
      continue
    }
    if (existsSync(to) && statSync(to).mtimeMs >= statSync(from).mtimeMs) continue
    const chat = parse(from)
    if (chat) writeFileSync(to, JSON.stringify({ session: id, ...chat }), { mode: 0o600 })
  }
}

// One letter stays one letter, so a place in the folded text is the same place in the original: "Önbellek" is found with "onbellek".
const fold = (text) =>
  [...text]
    .map((c) => {
      const f = c.normalize('NFD')[0].toLowerCase()
      return f === 'ı' ? 'i' : f.length === c.length ? f : c
    })
    .join('')

// The words around the first match, with the match between two control characters. Every word of the search has to be somewhere in the chat.
function find({ messages }, words) {
  const text = messages
      .flatMap((m) => [m.page, m.quote, m.text])
      .filter(Boolean)
      .join('\n')
      .normalize('NFC'),
    low = fold(text)
  if (!words.every((w) => low.includes(w))) return
  const at = low.indexOf(words[0]),
    end = at + words[0].length,
    from = Math.max(0, at - 40),
    flat = (t) => t.replace(/\s+/g, ' ')
  return `${from ? '…' : ''}${flat(text.slice(from, at))}\u0001${text.slice(at, end)}\u0002${flat(text.slice(end, end + 90))}…`
}

export function handleChats(req, res, path) {
  const send = (status, body) => {
    res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' })
    res.end(JSON.stringify(body))
  }
  if (req.method !== 'GET' || req.headers['x-tutor'] !== '1') return send(403, { error: 'Forbidden' })
  try {
    const id = path.split('/')[4]
    if (id !== undefined) {
      const file = join(store, `${id}.json`)
      return ID.test(id) && existsSync(file)
        ? send(200, JSON.parse(readFileSync(file, 'utf8')))
        : send(404, { error: 'Not found' })
    }
    const words = fold(
      (new URL(req.url, 'http://localhost').searchParams.get('q') ?? '').normalize('NFC').slice(0, 200),
    )
      .split(/\s+/)
      .filter(Boolean)
    if (!words.length) sync()
    const chats = readdirSync(store)
      .filter((f) => f.endsWith('.json'))
      .map((f) => JSON.parse(readFileSync(join(store, f), 'utf8')))
      .map((chat) => ({ ...chat, hit: words.length ? find(chat, words) : undefined }))
      .filter((chat) => !words.length || chat.hit)
      .map(({ session, workspace, at, messages, hit }) => ({
        session,
        workspace,
        at,
        hit,
        count: messages.length,
        title: (messages[0].quote && messages[0].text.length < 40
          ? `${messages[0].text} ${messages[0].quote}`
          : messages[0].text
        ).slice(0, 140),
        page: messages[0].page,
      }))
    send(
      200,
      chats.sort((a, b) => b.at.localeCompare(a.at)),
    )
  } catch (e) {
    console.error('tutor chats:', e)
    send(500, { error: 'The chats could not be read' })
  }
}
