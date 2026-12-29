import { createHash } from 'node:crypto'
import { readFileSync, statSync } from 'node:fs'
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'

const squeeze = {
  br: (b) => brotliCompressSync(b, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } }),
  gzip: (b) => gzipSync(b),
}
const packed = new Map()
const files = new Map()

// One way out for pages and files: a validator for revalidation, and compression for text.
export function send(req, res, body, headers) {
  const buffer = Buffer.from(body)
  const hash = createHash('sha1').update(buffer).digest('base64url')
  const type = headers['content-type'] ?? ''
  const text = /^(text\/|application\/(json|xml|manifest)|image\/(svg|x-icon))/.test(type) && buffer.length > 1024
  const accepts = String(req.headers['accept-encoding'] ?? '')
  const coding = text && ['br', 'gzip'].find((c) => new RegExp(`\\b${c}\\b`).test(accepts))
  const etag = `W/"${hash}"`
  const out = { ...headers, etag, ...(text ? { vary: 'accept-encoding' } : {}) }
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, out); return res.end() }
  let data = buffer
  if (coding) {
    const key = coding + hash
    if (!packed.has(key)) {
      if (packed.size > 500) packed.clear()
      packed.set(key, squeeze[coding](buffer))
    }
    data = packed.get(key)
    out['content-encoding'] = coding
  }
  res.writeHead(200, { ...out, 'content-length': data.length })
  res.end(req.method === 'HEAD' ? undefined : data)
}

export function sendFile(req, res, file, headers) {
  const { mtimeMs } = statSync(file)
  let hit = files.get(file)
  if (hit?.mtimeMs !== mtimeMs) files.set(file, (hit = { mtimeMs, body: readFileSync(file) }))
  send(req, res, hit.body, headers)
}

// Fonts and icons change rarely. Pictures may be rendered again, so they stay for an hour.
export const cacheFor = (path) => (/\.(woff2|ico)$|^\/(favicon\.svg|apple-touch-icon\.png|icon-[\w-]+\.png)$/.test(path) ? 'public, max-age=604800'
  : /\.(webp|png|jpg)$/.test(path) ? 'public, max-age=3600, stale-while-revalidate=86400' : 'no-cache')
