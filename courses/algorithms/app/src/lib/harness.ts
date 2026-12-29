import type { Lang, Problem, TestCase, ValueType } from '../types'

export interface TestResult {
  pass: boolean
  args: unknown[]
  expected: unknown
  actual?: unknown
  error?: string
  note?: string
  ms: number
}
export interface RunResponse {
  compileError?: string
  results: TestResult[]
  logs: string[]
}

export const JS_PRELUDE = `
class ListNode { constructor(val = 0, next = null) { this.val = val; this.next = next } }
class TreeNode { constructor(val = 0, left = null, right = null) { this.val = val; this.left = left; this.right = right } }
class Heap {
  constructor(compare = (a, b) => a - b) { this.data = []; this.compare = compare }
  get size() { return this.data.length }
  isEmpty() { return this.data.length === 0 }
  peek() { return this.data[0] }
  push(x) {
    const d = this.data; d.push(x)
    let i = d.length - 1
    while (i > 0) { const p = (i - 1) >> 1; if (this.compare(d[i], d[p]) >= 0) break; [d[i], d[p]] = [d[p], d[i]]; i = p }
  }
  pop() {
    const d = this.data; if (d.length === 0) return undefined
    const top = d[0]; const last = d.pop()
    if (d.length > 0) {
      d[0] = last; let i = 0
      for (;;) {
        const l = 2 * i + 1, r = l + 1; let m = i
        if (l < d.length && this.compare(d[l], d[m]) < 0) m = l
        if (r < d.length && this.compare(d[r], d[m]) < 0) m = r
        if (m === i) break
        ;[d[i], d[m]] = [d[m], d[i]]; i = m
      }
    }
    return top
  }
}
`

export const PY_PRELUDE = `from typing import *
from collections import defaultdict, deque, Counter, OrderedDict
from functools import lru_cache, cache, cmp_to_key, reduce
from itertools import accumulate, combinations, permutations, product
from bisect import bisect_left, bisect_right, insort
from heapq import heappush, heappop, heapify, heappushpop, nlargest, nsmallest
import math

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
`

interface Node {
  val: unknown
  next?: Node | null
  left?: Node | null
  right?: Node | null
}

export function toList(xs: unknown): Node | null {
  if (!Array.isArray(xs)) return null
  let head: Node | null = null
  for (let i = xs.length - 1; i >= 0; i--) head = { val: xs[i], next: head }
  return head
}

export function fromList(n: unknown): unknown[] {
  const out: unknown[] = []
  let cur = n as Node | null
  let guard = 0
  while (cur && guard++ < 100000) {
    out.push(cur.val)
    cur = cur.next ?? null
  }
  if (guard >= 100000) throw new Error('The returned list has a cycle or is too long.')
  return out
}

export function toTree(xs: unknown): Node | null {
  if (!Array.isArray(xs) || xs.length === 0 || xs[0] === null) return null
  const root: Node = { val: xs[0], left: null, right: null }
  const queue: Node[] = [root]
  let i = 1
  while (queue.length && i < xs.length) {
    const node = queue.shift()!
    if (i < xs.length && xs[i] !== null) {
      node.left = { val: xs[i], left: null, right: null }
      queue.push(node.left)
    }
    i++
    if (i < xs.length && xs[i] !== null) {
      node.right = { val: xs[i], left: null, right: null }
      queue.push(node.right)
    }
    i++
  }
  return root
}

export function fromTree(root: unknown): unknown[] {
  const out: unknown[] = []
  const queue: (Node | null)[] = [root as Node | null]
  let guard = 0
  while (queue.length && guard++ < 200000) {
    const n = queue.shift()!
    if (n) {
      out.push(n.val)
      queue.push(n.left ?? null, n.right ?? null)
    } else out.push(null)
  }
  while (out.length && out[out.length - 1] === null) out.pop()
  return out
}

export const canonical = (v: unknown): string =>
  JSON.stringify(v, (_k, x) =>
    x instanceof Map
      ? Object.fromEntries(x)
      : x instanceof Set
        ? [...x]
        : x === undefined
          ? null
          : typeof x === 'number' && !Number.isFinite(x)
            ? String(x)
            : x,
  )

const sortDeep = (v: unknown): unknown =>
  Array.isArray(v)
    ? v
        .map(sortDeep)
        .map((x) => [canonical(x), x] as const)
        .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
        .map((p) => p[1])
    : v

export function equal(actual: unknown, expected: unknown, mode: Problem['compare'] = 'exact'): boolean {
  if (mode === 'float') {
    const close = (a: unknown, b: unknown): boolean =>
      typeof a === 'number' && typeof b === 'number'
        ? Math.abs(a - b) <= 1e-5 * Math.max(1, Math.abs(b))
        : Array.isArray(a) && Array.isArray(b)
          ? a.length === b.length && a.every((x, i) => close(x, b[i]))
          : canonical(a) === canonical(b)
    return close(actual, expected)
  }
  if (mode === 'unordered' && Array.isArray(actual) && Array.isArray(expected)) {
    if (actual.length !== expected.length) return false
    const a = actual.map(canonical).sort()
    const b = expected.map(canonical).sort()
    return a.every((x, i) => x === b[i])
  }
  if (mode === 'unordered-deep') return canonical(sortDeep(actual)) === canonical(sortDeep(expected))
  return canonical(actual) === canonical(expected)
}

export function buildArgs(p: Problem, args: unknown[]): unknown[] {
  if (p.kind === 'class') return structuredClone(args)
  return args.map((a, i) => {
    const t: ValueType | undefined = p.params[i]?.type
    const v = structuredClone(a)
    return t === 'ListNode'
      ? toList(v)
      : t === 'TreeNode'
        ? toTree(v)
        : t === 'ListNode[]' && Array.isArray(v)
          ? v.map(toList)
          : v
  })
}

export function readResult(p: Problem, value: unknown, args: unknown[]): unknown {
  if (p.inPlace !== undefined) {
    const t = p.params[p.inPlace]?.type
    const v = args[p.inPlace]
    return t === 'ListNode' ? fromList(v) : t === 'TreeNode' ? fromTree(v) : v
  }
  return p.returns === 'ListNode' ? fromList(value) : p.returns === 'TreeNode' ? fromTree(value) : value
}

export function makeChecker(p: Problem): ((args: unknown[], out: unknown) => boolean) | null {
  if (p.compare !== 'custom' || !p.checker) return null
  return new Function(`return (${p.checker})`)() as (args: unknown[], out: unknown) => boolean
}

export function judge(p: Problem, t: TestCase, actual: unknown, checker: ReturnType<typeof makeChecker>): boolean {
  if (checker) {
    try {
      return Boolean(checker(structuredClone(t.args), actual))
    } catch {
      return false
    }
  }
  return equal(actual, t.expected, p.compare)
}

export function runJs(p: Problem, js: string, log: (...xs: unknown[]) => void): RunResponse {
  const logs: string[] = []
  let target: unknown
  try {
    const factory = new Function(
      'console',
      `${JS_PRELUDE}\nreturn (function () {\n${js}\n;return typeof ${p.fn} !== 'undefined' ? ${p.fn} : undefined\n})()`,
    )
    target = factory({ log, error: log, warn: log, info: log, debug: log })
    if (typeof target !== 'function')
      throw new Error(
        `No ${p.kind === 'class' ? 'class' : 'function'} named ${p.fn} was found. Keep the starter signature.`,
      )
  } catch (err) {
    return { compileError: (err as Error).message, results: [], logs }
  }
  const checker = makeChecker(p)
  const results = p.tests.map((t): TestResult => {
    const start = performance.now()
    try {
      const actual =
        p.kind === 'class'
          ? runClass(target as new (...a: unknown[]) => Record<string, (...a: unknown[]) => unknown>, t.args)
          : (() => {
              const args = buildArgs(p, t.args)
              const value = (target as (...a: unknown[]) => unknown)(...args)
              return readResult(p, value, args)
            })()
      const plain = JSON.parse(canonical(actual) ?? 'null')
      return {
        pass: judge(p, t, plain, checker),
        args: t.args,
        expected: t.expected,
        actual: plain,
        note: t.note,
        ms: performance.now() - start,
      }
    } catch (err) {
      return {
        pass: false,
        args: t.args,
        expected: t.expected,
        error: (err as Error)?.message ?? String(err),
        note: t.note,
        ms: performance.now() - start,
      }
    }
  })
  return { results, logs }
}

function runClass(
  Cls: new (...a: unknown[]) => Record<string, (...a: unknown[]) => unknown>,
  args: unknown[],
): unknown[] {
  const [ops, params] = structuredClone(args) as [string[], unknown[][]]
  const out: unknown[] = []
  let obj: Record<string, (...a: unknown[]) => unknown> | null = null
  ops.forEach((op, i) => {
    if (i === 0) {
      obj = new Cls(...(params[0] ?? []))
      out.push(null)
      return
    }
    if (!obj || typeof obj[op] !== 'function') throw new Error(`Method ${op} is missing.`)
    const r = obj[op](...(params[i] ?? []))
    out.push(r === undefined ? null : r)
  })
  return out
}

export const PY_RUNNER = `
import json, sys, io, time, traceback

def _to_list(xs):
    head = None
    for v in reversed(xs or []):
        head = ListNode(v, head)
    return head

def _from_list(n):
    out = []
    guard = 0
    while n is not None and guard < 100000:
        out.append(n.val)
        n = n.next
        guard += 1
    return out

def _to_tree(xs):
    if not xs or xs[0] is None:
        return None
    root = TreeNode(xs[0])
    q = deque([root])
    i = 1
    while q and i < len(xs):
        node = q.popleft()
        if i < len(xs) and xs[i] is not None:
            node.left = TreeNode(xs[i]); q.append(node.left)
        i += 1
        if i < len(xs) and xs[i] is not None:
            node.right = TreeNode(xs[i]); q.append(node.right)
        i += 1
    return root

def _from_tree(root):
    out = []
    q = deque([root])
    while q:
        n = q.popleft()
        if n is None:
            out.append(None)
        else:
            out.append(n.val); q.append(n.left); q.append(n.right)
    while out and out[-1] is None:
        out.pop()
    return out

def _plain(v):
    if hasattr(v, 'val') and hasattr(v, 'next'): return _from_list(v)
    if hasattr(v, 'val') and hasattr(v, 'left'): return _from_tree(v)
    if isinstance(v, (list, tuple)): return [_plain(x) for x in v]
    if isinstance(v, (set, frozenset)): return [_plain(x) for x in v]
    if isinstance(v, dict): return {str(k): _plain(x) for k, x in v.items()}
    if isinstance(v, float) and (v != v or v in (float('inf'), float('-inf'))): return str(v)
    return v

def _convert(t, v):
    if t == 'ListNode': return _to_list(v)
    if t == 'TreeNode': return _to_tree(v)
    if t == 'ListNode[]': return [_to_list(x) for x in v]
    return v

def _run(spec, code):
    if isinstance(spec, str):
        spec = json.loads(spec)
    out = io.StringIO()
    sys.stdout = out
    sys.stderr = out
    results = []
    try:
        ns = dict(_PRELUDE_NS)
        exec(compile(code, 'solution.py', 'exec'), ns)
        target = ns.get(spec['fn'])
        if target is None:
            raise NameError('No function or class named ' + spec['fn'] + ' was found. Keep the starter signature.')
    except BaseException:
        sys.stdout = sys.__stdout__
        sys.stderr = sys.__stderr__
        return json.dumps({'compileError': traceback.format_exc(limit=3).replace('File "<exec>"', 'File "harness"'), 'results': [], 'logs': out.getvalue().splitlines()[:200]})
    for t in spec['tests']:
        start = time.perf_counter()
        try:
            if spec.get('kind') == 'class':
                ops, params = json.loads(json.dumps(t['args']))
                obj = None
                res = []
                for i, op in enumerate(ops):
                    if i == 0:
                        obj = target(*(params[0] if params else []))
                        res.append(None)
                    else:
                        res.append(_plain(getattr(obj, op)(*params[i])))
                actual = res
            else:
                args = [_convert(spec['types'][i] if i < len(spec['types']) else 'any', a) for i, a in enumerate(json.loads(json.dumps(t['args'])))]
                value = target(*args)
                ip = spec.get('inPlace')
                actual = _plain(args[ip]) if ip is not None else _plain(value)
                rt = spec['types'][ip] if ip is not None else spec.get('returns')
                if actual is None and rt in ('ListNode', 'TreeNode'):
                    actual = []
            results.append({'actual': actual, 'ms': (time.perf_counter() - start) * 1000})
        except BaseException as e:
            tb = traceback.extract_tb(e.__traceback__)
            line = next((f.lineno for f in reversed(tb) if f.filename == 'solution.py'), None)
            msg = type(e).__name__ + ': ' + str(e) + (' (line ' + str(line) + ')' if line else '')
            results.append({'error': msg, 'ms': (time.perf_counter() - start) * 1000})
    sys.stdout = sys.__stdout__
    sys.stderr = sys.__stderr__
    return json.dumps({'results': results, 'logs': out.getvalue().splitlines()[:200]})
`

export const PY_BOOT =
  PY_PRELUDE +
  "\n_PRELUDE_NS = {k: v for k, v in dict(globals()).items() if not k.startswith('_')}\nimport sys as _sys\n_sys.setrecursionlimit(3000)\n" +
  PY_RUNNER

export function pySpec(p: Problem) {
  return {
    fn: p.fn,
    kind: p.kind ?? 'function',
    types: p.params.map((x) => x.type),
    returns: p.returns,
    inPlace: p.inPlace ?? null,
    tests: p.tests,
  }
}

export function finishPy(
  p: Problem,
  raw: { compileError?: string; results: { actual?: unknown; error?: string; ms: number }[]; logs: string[] },
): RunResponse {
  if (raw.compileError) return { compileError: raw.compileError, results: [], logs: raw.logs }
  const checker = makeChecker(p)
  return {
    logs: raw.logs,
    results: p.tests.map((t, i) => {
      const r = raw.results[i]
      if (!r || r.error !== undefined)
        return {
          pass: false,
          args: t.args,
          expected: t.expected,
          error: r?.error ?? 'No result',
          note: t.note,
          ms: r?.ms ?? 0,
        }
      return {
        pass: judge(p, t, r.actual, checker),
        args: t.args,
        expected: t.expected,
        actual: r.actual,
        note: t.note,
        ms: r.ms,
      }
    }),
  }
}

const tsType: Record<ValueType, string> = {
  number: 'number',
  string: 'string',
  boolean: 'boolean',
  'number[]': 'number[]',
  'string[]': 'string[]',
  'boolean[]': 'boolean[]',
  'number[][]': 'number[][]',
  'string[][]': 'string[][]',
  ListNode: 'ListNode | null',
  TreeNode: 'TreeNode | null',
  'ListNode[]': 'Array<ListNode | null>',
  any: 'any',
}
const pyType: Record<ValueType, string> = {
  number: 'int',
  string: 'str',
  boolean: 'bool',
  'number[]': 'List[int]',
  'string[]': 'List[str]',
  'boolean[]': 'List[bool]',
  'number[][]': 'List[List[int]]',
  'string[][]': 'List[List[str]]',
  ListNode: 'Optional[ListNode]',
  TreeNode: 'Optional[TreeNode]',
  'ListNode[]': 'List[Optional[ListNode]]',
  any: 'Any',
}

const uses = (p: Problem, t: ValueType) =>
  p.returns === t ||
  p.params.some((x) => x.type === t) ||
  (p.methods ?? []).some((m) => m.returns === t || m.params.some((x) => x.type === t))

export function starter(p: Problem, lang: Lang): string {
  const notes: string[] = []
  if (uses(p, 'ListNode') || uses(p, 'ListNode[]'))
    notes.push(
      lang === 'py' ? '# ListNode(val, next) is already defined.' : '// ListNode { val, next } is already defined.',
    )
  if (uses(p, 'TreeNode'))
    notes.push(
      lang === 'py'
        ? '# TreeNode(val, left, right) is already defined.'
        : '// TreeNode { val, left, right } is already defined.',
    )
  const head = notes.length ? notes.join('\n') + '\n' : ''
  if (p.kind === 'class') {
    const ms = p.methods ?? []
    if (lang === 'py') {
      return `${head}class ${p.fn}:\n    def __init__(self${p.params.map((x) => `, ${x.name}: ${pyType[x.type]}`).join('')}):\n        pass\n${ms.map((m) => `\n    def ${m.name}(self${m.params.map((x) => `, ${x.name}: ${pyType[x.type]}`).join('')}) -> ${m.returns === 'void' ? 'None' : pyType[m.returns]}:\n        pass\n`).join('')}`
    }
    const sig = (xs: { name: string; type: ValueType }[]) =>
      xs.map((x) => (lang === 'ts' ? `${x.name}: ${tsType[x.type]}` : x.name)).join(', ')
    const ret = (r: ValueType | 'void') => (lang === 'ts' ? `: ${r === 'void' ? 'void' : tsType[r]}` : '')
    return `${head}class ${p.fn} {\n  constructor(${sig(p.params)}) {\n  }\n${ms.map((m) => `\n  ${m.name}(${sig(m.params)})${ret(m.returns)} {\n  }\n`).join('')}}\n`
  }
  if (lang === 'py') {
    const ret = p.inPlace !== undefined ? 'None' : pyType[p.returns]
    return `${head}def ${p.fn}(${p.params.map((x) => `${x.name}: ${pyType[x.type]}`).join(', ')}) -> ${ret}:\n    pass\n`
  }
  if (lang === 'ts') {
    const ret = p.inPlace !== undefined ? 'void' : tsType[p.returns]
    return `${head}function ${p.fn}(${p.params.map((x) => `${x.name}: ${tsType[x.type]}`).join(', ')}): ${ret} {\n\n}\n`
  }
  const doc = `/**\n${p.params.map((x) => ` * @param {${tsType[x.type]}} ${x.name}`).join('\n')}\n * @return {${p.inPlace !== undefined ? 'void' : tsType[p.returns]}}\n */\n`
  return `${head}${doc}function ${p.fn}(${p.params.map((x) => x.name).join(', ')}) {\n\n}\n`
}
