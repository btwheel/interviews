import type { Problem } from '../types'
import { PY_BOOT, pySpec } from './harness'

interface Pyodide {
  runPython: (code: string) => unknown
  globals: { get: (k: string) => (...a: unknown[]) => string }
}

let ready: Promise<Pyodide> | null = null

function boot(indexURL: string) {
  ready ??= (async () => {
    const mod = (await import(/* @vite-ignore */ `${indexURL}pyodide.mjs`)) as {
      loadPyodide: (o: { indexURL: string }) => Promise<Pyodide>
    }
    const py = await mod.loadPyodide({ indexURL })
    py.runPython(PY_BOOT)
    return py
  })()
  return ready
}

self.onmessage = async (
  e: MessageEvent<
    { type: 'boot'; indexURL: string } | { type: 'run'; indexURL: string; problem: Problem; code: string }
  >,
) => {
  const msg = e.data
  try {
    const py = await boot(msg.indexURL)
    if (msg.type === 'boot') {
      self.postMessage({ type: 'ready' })
      return
    }
    const out = py.globals.get('_run')(JSON.stringify(pySpec(msg.problem)), msg.code)
    self.postMessage({ type: 'result', raw: JSON.parse(out) })
  } catch (err) {
    self.postMessage({ type: 'fatal', error: (err as Error).message })
  }
}
