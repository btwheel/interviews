import { transform } from 'sucrase'
import type { SimTest } from './types'

export interface TestResult {
  name: string
  pass: boolean
  error?: string
}
export interface RunResult {
  compileError?: string
  results: TestResult[]
  logs: string[]
}

const show = (v: unknown) =>
  typeof v === 'string'
    ? JSON.stringify(v)
    : v instanceof Error
      ? v.message
      : (JSON.stringify(v, (_k, x) =>
          x instanceof Map ? Object.fromEntries(x) : x instanceof Set ? [...x] : x === undefined ? 'undefined' : x,
        ) ?? String(v))
const AsyncFunction = (async () => {}).constructor as new (...args: string[]) => (...values: unknown[]) => Promise<void>

// Shared by the browser worker and tools/check.mjs, so a scenario is proven with the code the reader runs.
export async function runTests(source: string, exports: string[], tests: SimTest[]): Promise<RunResult> {
  const logs: string[] = []
  const log = (...xs: unknown[]) => {
    if (logs.length < 100) logs.push(xs.map((x) => (typeof x === 'string' ? x : show(x))).join(' '))
  }
  const console = { log, info: log, warn: log, error: log }
  const ok = (value: unknown, message = 'expected a truthy value') => {
    if (!value) throw new Error(message)
  }
  const eq = (actual: unknown, expected: unknown) => {
    if (show(actual) !== show(expected)) throw new Error(`expected ${show(expected)}, got ${show(actual)}`)
  }
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
  let load: (console: unknown) => unknown[]
  try {
    const js = transform(source.replace(/^export /gm, ''), { transforms: ['typescript'] }).code
    load = new Function('console', `${js}\nreturn [${exports.join(', ')}]`) as typeof load
    load(console)
  } catch (e) {
    return { compileError: (e as Error).message, results: [], logs }
  }
  const results: TestResult[] = []
  for (const t of tests) {
    try {
      await new AsyncFunction(...exports, 'eq', 'ok', 'sleep', t.code)(...load(console), eq, ok, sleep)
      results.push({ name: t.name, pass: true })
    } catch (e) {
      results.push({ name: t.name, pass: false, error: e instanceof Error ? e.message : String(e) })
    }
  }
  return { results, logs }
}
