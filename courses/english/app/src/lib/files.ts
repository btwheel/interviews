import { proxied, proxyHeaders } from './coach'
import { hosted } from '../../../../../tutor/hosted'

export interface LocalFile {
  id: string
  name: string
  kind: 'pdf' | 'txt'
  data: ArrayBuffer | string
  added: number
}

const DB = 'english-files'
function db() {
  return new Promise<IDBDatabase>((ok, fail) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore('files', { keyPath: 'id' })
    r.onsuccess = () => ok(r.result)
    r.onerror = () => fail(r.error)
  })
}
async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) {
  const d = await db()
  return new Promise<T>((ok, fail) => {
    const r = fn(d.transaction('files', mode).objectStore('files'))
    r.onsuccess = () => ok(r.result)
    r.onerror = () => fail(r.error)
  })
}
export const saveFile = (f: LocalFile) => tx('readwrite', (s) => s.put(f))
export const getFile = (id: string) => tx<LocalFile | undefined>('readonly', (s) => s.get(id))
export const listFiles = () => tx<LocalFile[]>('readonly', (s) => s.getAll())
export const deleteFile = (id: string) => tx('readwrite', (s) => s.delete(id))

// Joins PDF text items into paragraphs: a line break with a large vertical gap or a short previous line ends a paragraph.
export async function pdfParagraphs(data: ArrayBuffer) {
  const [pdfjs, worker] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')])
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  const doc = await pdfjs.getDocument({ data: new Uint8Array(data) }).promise
  const out: string[] = []
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p)
    const content = await page.getTextContent()
    let para = ''
    let lastY: number | null = null
    let lastLen = 0
    for (const it of content.items as { str: string; transform: number[]; hasEOL?: boolean; height: number }[]) {
      const y = it.transform[5]
      if (lastY !== null && Math.abs(lastY - y) > (it.height || 10) * 1.8 && para.trim()) {
        out.push(para.trim())
        para = ''
      } else if (lastY !== null && lastY !== y && lastLen < 40 && /[.!?:]$/.test(para.trim())) {
        out.push(para.trim())
        para = ''
      }
      para += it.str + (it.hasEOL ? ' ' : '')
      if (it.str.trim()) {
        lastY = y
        lastLen = it.str.length
      }
    }
    if (para.trim()) out.push(para.trim())
  }
  return out.map((s) => s.replace(/\s+/g, ' ').replace(/(\w)- (\w)/g, '$1$2')).filter((s) => s.length > 1)
}

export function textParagraphs(text: string) {
  const start = text.search(/\*\*\* ?START OF (THE|THIS) PROJECT GUTENBERG[^\n]*\n/i)
  const end = text.search(/\*\*\* ?END OF (THE|THIS) PROJECT GUTENBERG/i)
  let body = text.slice(start >= 0 ? text.indexOf('\n', start) + 1 : 0, end > 0 ? end : undefined)
  body = body.replace(/\r/g, '').replace(/_([^_]+)_/g, '$1')
  return body
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, ' ').trim())
    .filter((p) => p && !/^\[Illustration[^\]]*\]$/i.test(p))
}

export async function fetchRemote(url: string) {
  if (hosted)
    throw new Error(
      'This site cannot load text from other sites. Download the book as a text file and open the file here, or run your own copy of the project.',
    )
  const r = await fetch(proxied(url), { headers: proxyHeaders })
  if (!r.ok) throw new Error((await r.text()) || `Could not load the text (${r.status}).`)
  return r
}
