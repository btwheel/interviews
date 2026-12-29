import { glossary } from '../content/glossary'
import { sqlDocs } from '../content/sqlDocs'
import type { GlossaryTerm } from '../types'

interface MdNode {
  type: string
  value?: string
  children?: MdNode[]
  data?: { hName?: string; hProperties?: Record<string, unknown> }
}

const aliases: Record<string, string[]> = {
  'exactly-once semantics': ['exactly-once', 'EOS'],
  'offset commit': ['committed offset', 'committed offsets', 'commit offsets'],
  'vector index (HNSW)': ['HNSW', 'vector index'],
  'idempotent producer': ['idempotent producers'],
  'consumer lag': ['lag'],
  'transaction isolation level': ['isolation level', 'isolation levels'],
  'retry with jitter': ['jitter'],
  'outbox pattern': ['outbox', 'transactional outbox'],
  'inbox pattern': ['inbox'],
  'dead letter queue': ['DLQ', 'dead-letter queue'],
  'Schema Registry': ['schema registry'],
  'EXPLAIN ANALYZE': ['EXPLAIN'],
  'distributed tracing': ['tracing', 'trace'],
  'structured logging': ['structured logs'],
  'leader election': ['leader elections'],
  'rate limiting': ['rate limit', 'rate limits', 'rate limiter'],
  'feature flag': ['feature flags'],
  'connection pool': ['connection pooling', 'PgBouncer'],
}

const skip = new Set(['operator', 'token', 'deadline', 'REST', 'trace', 'log', 'commit', 'pipeline'])

export const termByKey: Record<string, GlossaryTerm> = {}
const caseSensitive: string[] = []
const caseless: string[] = []
const lookup = new Map<string, string>()

for (const g of glossary) {
  for (const name of [g.term, ...(aliases[g.term] ?? [])]) {
    if (skip.has(name)) continue
    termByKey[g.term] = g
    const sensitive = /[A-Z]/.test(name)
    lookup.set(sensitive ? name : name.toLowerCase(), g.term)
    ;(sensitive ? caseSensitive : caseless).push(name)
  }
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const alt = (list: string[]) => list.sort((a, b) => b.length - a.length).map(esc).join('|')
const reSensitive = new RegExp(`(?<![\\w-])(${alt(caseSensitive)})(?:s|es)?(?![\\w-])`, 'g')
const reCaseless = new RegExp(`(?<![\\w-])(${alt(caseless)})(?:s|es)?(?![\\w-])`, 'gi')

function canonical(match: string) {
  return lookup.get(match) ?? lookup.get(match.toLowerCase())
}

function findAll(text: string) {
  const hits: { start: number; end: number; key: string }[] = []
  for (const re of [reSensitive, reCaseless]) {
    re.lastIndex = 0
    for (let m; (m = re.exec(text)); ) {
      const key = canonical(m[1])
      if (key) hits.push({ start: m.index, end: m.index + m[0].length, key })
    }
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end)
  const out: typeof hits = []
  for (const h of hits) if (!out.length || h.start >= out[out.length - 1].end) out.push(h)
  return out
}

export function termKeyFor(text: string) {
  return canonical(text.trim())
}

export function sqlKeyFor(text: string) {
  const k = text.trim().toUpperCase().replace(/\s+.*/, '')
  return sqlDocs[k] ? k : undefined
}

const opaque = new Set(['link', 'linkReference', 'heading', 'code', 'html', 'definition'])

// Only the first mention of a term under each heading gets a tooltip, so dense text does not turn into a sea of underlines.
export function remarkTerms() {
  return (tree: MdNode) => {
    const walk = (node: MdNode, seen: Set<string>) => {
      const root = node.type === 'root'
      if (!node.children) return
      const out: MdNode[] = []
      for (const child of node.children) {
        if (child.type === 'text' && child.value) {
          let last = 0
          for (const h of findAll(child.value)) {
            if (seen.has(h.key)) continue
            seen.add(h.key)
            if (h.start > last) out.push({ type: 'text', value: child.value.slice(last, h.start) })
            out.push({
              type: 'emphasis',
              data: { hName: 'dfn', hProperties: { className: ['term'], dataTipTerm: h.key, tabIndex: 0 } },
              children: [{ type: 'text', value: child.value.slice(h.start, h.end) }],
            })
            last = h.end
          }
          out.push(last ? { type: 'text', value: child.value.slice(last) } : child)
        } else if (child.type === 'inlineCode' && child.value) {
          const term = termKeyFor(child.value)
          const sql = term ? undefined : sqlKeyFor(child.value)
          if (term || sql) child.data = { hProperties: term ? { dataTipTerm: term, tabIndex: 0 } : { dataTipSql: sql, tabIndex: 0 } }
          out.push(child)
        } else {
          if (root && child.type === 'heading') seen = new Set()
          if (!opaque.has(child.type)) walk(child, seen)
          out.push(child)
        }
      }
      node.children = out
    }
    walk(tree, new Set())
  }
}

const calloutKinds = new Set(['summary', 'analogy', 'key', 'warning', 'interview', 'tip', 'note'])

export function remarkCallouts() {
  return (tree: MdNode) => {
    const walk = (node: MdNode) => {
      for (const child of node.children ?? []) {
        if (child.type === 'blockquote') {
          const first = child.children?.[0]
          const text = first?.type === 'paragraph' ? first.children?.[0] : undefined
          const m = text?.type === 'text' ? /^\[!(\w+)\][ \t]*([^\n]*)\n?/.exec(text.value ?? '') : null
          if (first && text && m && calloutKinds.has(m[1].toLowerCase())) {
            const kind = m[1].toLowerCase()
            text.value = (text.value ?? '').slice(m[0].length)
            const rest = text.value || (first.children?.length ?? 0) > 1 ? [first, ...(child.children?.slice(1) ?? [])] : (child.children?.slice(1) ?? [])
            child.data = { hName: 'aside', hProperties: { className: ['callout', `callout-${kind}`], dataKind: kind, dataTitle: m[2].trim() } }
            child.children = rest
          }
        }
        walk(child)
      }
    }
    walk(tree)
  }
}
