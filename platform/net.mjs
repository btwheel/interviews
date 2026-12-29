import http from 'node:http'
import https from 'node:https'
import { lookup } from 'node:dns'
import { BlockList, isIP } from 'node:net'
import { brotliDecompressSync, gunzipSync, inflateSync } from 'node:zlib'

export const AGENT = 'BreakTheWheelBot/0.1 (+https://breakthewheel.org)'
const MAX = 3 * 1024 * 1024

// Contributors choose the URLs, so the server must never reach its own network through them.
const blocked = new BlockList()
for (const [a, n] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.88.99.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 3],
])
  blocked.addSubnet(a, n, 'ipv4')
const global6 = new BlockList()
global6.addSubnet('2000::', 3, 'ipv6')
for (const [a, n] of [
  ['2001::', 23],
  ['2001:db8::', 32],
  ['2002::', 16],
  ['3fff::', 20],
])
  blocked.addSubnet(a, n, 'ipv6')
export const isPublic = (ip) =>
  isIP(ip) === 4
    ? !blocked.check(ip, 'ipv4')
    : isIP(ip) === 6 && global6.check(ip, 'ipv6') && !blocked.check(ip, 'ipv6')

const safeLookup = (host, options, cb) =>
  lookup(host, { ...options, all: true }, (err, list) => {
    if (err) return cb(err)
    if (!list.length || list.some((a) => !isPublic(a.address)))
      return cb(new Error(`${host} does not resolve to a public address`))
    options.all ? cb(null, list) : cb(null, list[0].address, list[0].family)
  })

export function publicUrl(input) {
  let u
  try {
    u = new URL(input)
  } catch {
    throw new Error(`"${input}" is not a URL`)
  }
  const host = u.hostname.replace(/^\[|\]$/g, '')
  if (!['http:', 'https:'].includes(u.protocol) || u.port || u.username || u.password)
    throw new Error('Use a plain http or https URL without a port or credentials')
  if (isIP(host) ? !isPublic(host) : !host.includes('.')) throw new Error(`${host} is not a public host`)
  u.hash = ''
  return u
}

const request = (u, headers) =>
  new Promise((ok, fail) => {
    const signal = AbortSignal.timeout(20000)
    const req = (u.protocol === 'https:' ? https : http).get(
      u,
      {
        lookup: safeLookup,
        signal,
        agent: false,
        headers: {
          'user-agent': AGENT,
          accept: 'text/html,application/xhtml+xml,application/xml,application/json,text/*;q=0.9,*/*;q=0.5',
          'accept-encoding': 'gzip, br, deflate',
          ...headers,
        },
      },
      (res) => {
        const chunks = []
        let size = 0
        res.on('data', (c) => {
          size += c.length
          size > MAX ? req.destroy(new Error('Response is larger than 3 MB')) : chunks.push(c)
        })
        res.on('error', fail)
        res.on('end', () => {
          try {
            const raw = Buffer.concat(chunks),
              o = { maxOutputLength: MAX * 4 }
            const enc = res.headers['content-encoding']
            const body = !raw.length
              ? raw
              : enc === 'gzip'
                ? gunzipSync(raw, o)
                : enc === 'br'
                  ? brotliDecompressSync(raw, o)
                  : enc === 'deflate'
                    ? inflateSync(raw, o)
                    : raw
            ok({ status: res.statusCode, headers: res.headers, buffer: body })
          } catch (e) {
            fail(e)
          }
        })
      },
    )
    req.on('error', fail)
  })

// `allow` runs on every redirect target too, so a crawl cannot be moved past robots.txt or off its host.
export async function get(input, { headers = {}, allow } = {}) {
  let u = publicUrl(input)
  for (let hop = 0; hop < 6; hop++) {
    if (allow && !allow(u)) throw new Error('Not allowed by the crawl rules')
    const r = await request(u, headers)
    if ([301, 302, 303, 307, 308].includes(r.status) && r.headers.location) {
      u = publicUrl(new URL(r.headers.location, u).href)
      continue
    }
    const type = r.headers['content-type'] ?? ''
    const charset = /charset=["']?([\w-]+)/i.exec(type)?.[1] ?? 'utf-8'
    let decoder
    try {
      decoder = new TextDecoder(charset)
    } catch {
      decoder = new TextDecoder()
    }
    return { url: u.href, status: r.status, type, headers: r.headers, body: decoder.decode(r.buffer) }
  }
  throw new Error('Too many redirects')
}

const named = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  mdash: '\u2014',
  ndash: '\u2013',
  hellip: '\u2026',
  rsquo: '\u2019',
  lsquo: '\u2018',
  rdquo: '\u201d',
  ldquo: '\u201c',
  copy: '\u00a9',
}
export const decode = (s) =>
  s.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] !== '#') return named[e.toLowerCase()] ?? m
    const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1))
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ''
  })

export function readHtml(html, base) {
  const title = decode(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '')
    .replace(/\s+/g, ' ')
    .trim()
  const links = [...html.matchAll(/<a\s[^>]*?href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)].flatMap((m) => {
    try {
      const u = new URL(decode(m[1] ?? m[2] ?? m[3]), base)
      u.hash = ''
      return [u.href]
    } catch {
      return []
    }
  })
  const clean = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|svg|template|iframe)\b[\s\S]*?<\/\1\s*>/gi, ' ')
  const main =
    /<main\b[^>]*>([\s\S]*)<\/main>/i.exec(clean)?.[1] ??
    /<article\b[^>]*>([\s\S]*)<\/article>/i.exec(clean)?.[1] ??
    clean.replace(/<(head|nav|header|footer|aside)\b[\s\S]*?<\/\1\s*>/gi, ' ')
  const text = decode(
    main
      .replace(/<h([1-6])\b[^>]*>/gi, (_, n) => `\n\n${'#'.repeat(n)} `)
      .replace(/<li\b[^>]*>/gi, '\n- ')
      .replace(/<(br|\/p|\/div|\/h[1-6]|\/li|\/tr|\/pre|\/section)\b[^>]*>/gi, '\n')
      .replace(/<\/t[dh]>/gi, ' | ')
      .replace(/<[^>]*>/g, ''),
  )
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return { title, text, links }
}

export async function readPage(url, options) {
  const r = await get(url, options)
  if (r.status !== 200) return { ...r, title: '', text: '', links: [] }
  if (/html/.test(r.type) || /^\s*<(!doctype html|html)/i.test(r.body)) return { ...r, ...readHtml(r.body, r.url) }
  if (/^(text\/|application\/(json|xml|.*\+(json|xml)))/.test(r.type))
    return { ...r, title: r.url, text: r.body, links: [] }
  return { ...r, title: r.url, text: '', links: [] }
}
