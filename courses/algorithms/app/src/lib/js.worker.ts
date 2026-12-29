import { transform } from 'sucrase'
import type { Problem } from '../types'
import { canonical, runJs, type RunResponse } from './harness'

self.onmessage = (e: MessageEvent<{ problem: Problem; code: string; lang: 'js' | 'ts' }>) => {
  const { problem, code, lang } = e.data
  const logs: string[] = []
  const log = (...xs: unknown[]) => {
    if (logs.length < 200) logs.push(xs.map((x) => (typeof x === 'string' ? x : canonical(x))).join(' '))
  }
  let js = code
  try {
    if (lang === 'ts') js = transform(code, { transforms: ['typescript'], disableESTransforms: true }).code
  } catch (err) {
    self.postMessage({ compileError: (err as Error).message, results: [], logs } satisfies RunResponse)
    return
  }
  const res = runJs(problem, js, log)
  self.postMessage({ ...res, logs } satisfies RunResponse)
}
