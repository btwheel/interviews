import { transform } from 'sucrase'
import type { TestCase } from '../types'

export interface RunRequest { code: string; fn: string; tests: TestCase[]; unordered?: boolean }
export interface TestResult { pass: boolean; args: unknown[]; expected: unknown; actual?: unknown; error?: string; note?: string; ms: number }
export interface RunResponse { compileError?: string; results: TestResult[]; logs: string[] }

const canonical = (v: unknown): string => JSON.stringify(v, (_k, x) => (x instanceof Map ? Object.fromEntries(x) : x instanceof Set ? [...x] : x === undefined ? null : x))

function equal(a: unknown, b: unknown, unordered: boolean) {
  if (unordered && Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false
    const sa = a.map(canonical).sort()
    const sb = b.map(canonical).sort()
    return sa.every((x, i) => x === sb[i])
  }
  return canonical(a) === canonical(b)
}

self.onmessage = (e: MessageEvent<RunRequest>) => {
  const { code, fn, tests, unordered = false } = e.data
  const logs: string[] = []
  const log = (...xs: unknown[]) => { if (logs.length < 200) logs.push(xs.map((x) => (typeof x === 'string' ? x : canonical(x))).join(' ')) }
  let target: (...args: unknown[]) => unknown
  try {
    const js = transform(code, { transforms: ['typescript'] }).code
    target = new Function('console', `${js}\nreturn typeof ${fn} === 'function' ? ${fn} : undefined`)({ log, error: log, warn: log, info: log }) as typeof target
    if (typeof target !== 'function') throw new Error(`No function named ${fn} was found. Keep the starter signature.`)
  } catch (err) {
    self.postMessage({ compileError: (err as Error).message, results: [], logs } satisfies RunResponse)
    return
  }
  const results: TestResult[] = tests.map((t) => {
    const args = structuredClone(t.args)
    const start = performance.now()
    try {
      const actual = target(...args)
      return { pass: equal(actual, t.expected, unordered), args: t.args, expected: t.expected, actual, note: t.note, ms: performance.now() - start }
    } catch (err) {
      return { pass: false, args: t.args, expected: t.expected, error: (err as Error).message, note: t.note, ms: performance.now() - start }
    }
  })
  self.postMessage({ results, logs } satisfies RunResponse)
}
