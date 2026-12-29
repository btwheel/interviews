import { createHash } from 'node:crypto'
import { createReadStream, readFileSync, statSync } from 'node:fs'
import { join, sep } from 'node:path'
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'

const types = {
  '.html': 'text/html; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.vtt': 'text/vtt',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.zip': 'application/zip',
  '.webmanifest': 'application/manifest+json',
  '.data': 'application/octet-stream',
}
export const typeOf = (file) => types[/\.\w+$/.exec(file)?.[0]] ?? 'application/octet-stream'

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
  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, out)
    return res.end()
  }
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

export const sendText = (res, status, text) => {
  res.writeHead(status, { 'content-type': types['.txt'] })
  res.end(text)
}
export const redirect = (res, location) => {
  res.writeHead(301, { location })
  res.end()
}

const COMPRESSED = /\.(html|js|css|json|svg|wasm)$/
export function sendFile(req, res, file, cache = 'no-cache') {
  const headers = { 'content-type': typeOf(file), 'cache-control': cache }
  const { mtimeMs, size } = statSync(file)
  // Sound and other large files go out as a stream and are not kept in memory.
  if (!COMPRESSED.test(file) && size > 2 ** 20) {
    res.writeHead(200, { ...headers, 'content-length': size })
    return createReadStream(file).pipe(res)
  }
  let hit = files.get(file)
  if (hit?.mtimeMs !== mtimeMs) files.set(file, (hit = { mtimeMs, body: readFileSync(file) }))
  send(req, res, hit.body, headers)
}

// The file at `path` in `folder`. An address can never leave the folder.
export function fileIn(folder, path) {
  const file = join(folder, path)
  return file.startsWith(folder + sep) && statSync(file, { throwIfNoEntry: false })?.isFile() ? file : undefined
}

// Fonts and icons change rarely. Pictures may be rendered again, so they stay for an hour.
export const cacheFor = (path) => {
  if (/\.(woff2|ico)$|^\/(favicon\.svg|apple-touch-icon\.png|icon-[\w-]+\.png)$/.test(path))
    return 'public, max-age=604800'
  return /\.(webp|png|jpg)$/.test(path) ? 'public, max-age=3600, stale-while-revalidate=86400' : 'no-cache'
}
