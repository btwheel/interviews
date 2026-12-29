import type { Lang, Problem } from '../types'
import { finishPy, type RunResponse } from './harness'

export const TIME_LIMIT_MS = 5000
const indexURL = new URL('pyodide/', document.baseURI).href

export function runJsWorker(problem: Problem, code: string, lang: 'js' | 'ts'): Promise<RunResponse> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./js.worker.ts', import.meta.url), { type: 'module' })
    const done = (r: RunResponse) => {
      clearTimeout(timer)
      worker.terminate()
      resolve(r)
    }
    const timer = setTimeout(
      () =>
        done({
          compileError: `Stopped after ${TIME_LIMIT_MS / 1000} s. Look for an infinite loop or an algorithm too slow for the input size.`,
          results: [],
          logs: [],
        }),
      TIME_LIMIT_MS,
    )
    worker.onmessage = (e: MessageEvent<RunResponse>) => done(e.data)
    worker.onerror = (e) => done({ compileError: e.message || 'The worker failed to start.', results: [], logs: [] })
    worker.postMessage({ problem: JSON.parse(JSON.stringify(problem)), code, lang })
  })
}

let py: Worker | null = null
let pyReady: Promise<void> | null = null

function pythonWorker() {
  if (!py) {
    py = new Worker(new URL('./py.worker.ts', import.meta.url), { type: 'module' })
    const w = py
    pyReady = new Promise((resolve, reject) => {
      const onMsg = (e: MessageEvent<{ type: string; error?: string }>) => {
        if (e.data.type === 'ready') {
          w.removeEventListener('message', onMsg)
          resolve()
        }
        if (e.data.type === 'fatal') {
          w.removeEventListener('message', onMsg)
          reject(new Error(e.data.error))
        }
      }
      w.addEventListener('message', onMsg)
      w.postMessage({ type: 'boot', indexURL })
    })
  }
  return { worker: py, ready: pyReady! }
}

export const warmPython = () => {
  pythonWorker().ready.catch(() => {})
}

export async function runPyWorker(
  problem: Problem,
  code: string,
  onStatus?: (s: string) => void,
): Promise<RunResponse> {
  const { worker, ready } = pythonWorker()
  onStatus?.('Loading Python (first run only)…')
  try {
    await ready
  } catch (err) {
    py?.terminate()
    py = null
    return { compileError: `Python could not start: ${(err as Error).message}`, results: [], logs: [] }
  }
  onStatus?.('Running…')
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      worker.terminate()
      py = null
      resolve({
        compileError: `Stopped after ${TIME_LIMIT_MS / 1000} s. Look for an infinite loop or an algorithm too slow for the input size.`,
        results: [],
        logs: [],
      })
    }, TIME_LIMIT_MS)
    const onMsg = (e: MessageEvent<{ type: string; raw?: Parameters<typeof finishPy>[1]; error?: string }>) => {
      if (e.data.type !== 'result' && e.data.type !== 'fatal') return
      clearTimeout(timer)
      worker.removeEventListener('message', onMsg)
      resolve(
        e.data.type === 'result'
          ? finishPy(problem, e.data.raw!)
          : { compileError: e.data.error, results: [], logs: [] },
      )
    }
    worker.addEventListener('message', onMsg)
    worker.postMessage({ type: 'run', indexURL, problem: JSON.parse(JSON.stringify(problem)), code })
  })
}

export function run(problem: Problem, code: string, lang: Lang, onStatus?: (s: string) => void) {
  return lang === 'py' ? runPyWorker(problem, code, onStatus) : runJsWorker(problem, code, lang)
}
