import { hosted } from '../../../../../tutor/hosted'
import type { Feedback } from './store'

const headers = { 'content-type': 'application/json', 'x-english': '1' }

// Feedback on speaking and writing needs the claude CLI, which only a copy on the reader's computer can start.
const needsCopy = () => {
  if (hosted)
    throw new Error(
      'This feedback runs in the copy on your own computer. Here, mark your text and press Ask Claude: it opens in your own Claude.',
    )
}

export async function coachJson<T = Feedback>(body: Record<string, unknown>): Promise<T> {
  needsCopy()
  const r = await fetch('/api/english/coach', { method: 'POST', headers, body: JSON.stringify(body) })
  const data = await r.json().catch(() => ({ error: `The coach returned ${r.status}.` }))
  if (!r.ok || data.error) throw new Error(data.error ?? `The coach returned ${r.status}.`)
  return data as T
}

export async function coachStream(
  body: Record<string, unknown>,
  on: { text: (t: string) => void; session?: (id: string) => void },
  signal?: AbortSignal,
) {
  needsCopy()
  const r = await fetch('/api/english/coach', { method: 'POST', headers, body: JSON.stringify(body), signal })
  if (!r.ok || !r.body) throw new Error(`The coach returned ${r.status}.`)
  const reader = r.body.getReader()
  const dec = new TextDecoder()
  let buf = ''
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    buf += dec.decode(value, { stream: true })
    let i
    while ((i = buf.indexOf('\n\n')) >= 0) {
      const line = buf.slice(0, i).replace(/^data: /, '')
      buf = buf.slice(i + 2)
      const e = JSON.parse(line) as { type: string; text?: string; id?: string; message?: string }
      if (e.type === 'text' && e.text) on.text(e.text)
      else if (e.type === 'session' && e.id) on.session?.(e.id)
      else if (e.type === 'error') throw new Error(e.message)
    }
  }
}

export const proxied = (url: string) => `/api/english/fetch?url=${encodeURIComponent(url)}`
export const proxyHeaders = { 'x-english': '1' }
