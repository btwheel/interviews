import type { RunRequest, RunResponse } from './runner.worker'

export const TIME_LIMIT_MS = 4000

export function runInWorker(req: RunRequest): Promise<RunResponse> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./runner.worker.ts', import.meta.url), { type: 'module' })
    const timer = setTimeout(() => {
      worker.terminate()
      resolve({ compileError: `Stopped after ${TIME_LIMIT_MS / 1000} s. Look for an infinite loop or an algorithm that is too slow for the input size.`, results: [], logs: [] })
    }, TIME_LIMIT_MS)
    worker.onmessage = (e: MessageEvent<RunResponse>) => {
      clearTimeout(timer)
      worker.terminate()
      resolve(e.data)
    }
    worker.onerror = (e) => {
      clearTimeout(timer)
      worker.terminate()
      resolve({ compileError: e.message || 'The worker failed to start.', results: [], logs: [] })
    }
    worker.postMessage(req)
  })
}
