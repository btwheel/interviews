import { createServer } from 'node:http'
import { createMcpHandler } from '@modelcontextprotocol/server'
import { serveStdio } from '@modelcontextprotocol/server/stdio'
import { toNodeHandler } from '@modelcontextprotocol/node'
import { localUser, meta, now, userByToken } from './db.mjs'
import { recoverCrawls } from './crawl.mjs'
import { isPublicPack, modulesOf, packByKey, packKey, publicPack, publicPacks } from './content.mjs'
import { lastScan, scan, seedSources } from './fresh.mjs'
import { buildServer } from './tools.mjs'

seedSources()

if (process.argv.includes('--stdio')) {
  const token = process.env.INTERVIEWS_TOKEN
  const user = token ? userByToken(token) : localUser()
  if (!user) {
    console.error('INTERVIEWS_TOKEN is not valid')
    process.exit(1)
  }
  serveStdio(() => {
    meta.set('connected', now())
    return buildServer(user)
  })
} else {
  recoverCrawls()
  const port = Number(process.env.PLATFORM_PORT ?? 4330)
  const hosts = new Set([
    `127.0.0.1:${port}`,
    `localhost:${port}`,
    ...(process.env.PLATFORM_HOSTS ?? '')
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean),
  ])
  const mcp = toNodeHandler(createMcpHandler(({ authInfo }) => buildServer(authInfo.extra.user)))
  const windows = new Map()
  const limited = (key, max) => {
    const slot = Math.floor(Date.now() / 60e3),
      w = windows.get(key)
    if (windows.size > 10000) windows.clear()
    if (w?.slot !== slot) {
      windows.set(key, { slot, n: 1 })
      return false
    }
    return ++w.n > max
  }
  const json = (res, status, body, headers = {}) => {
    res.writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'x-content-type-options': 'nosniff',
      ...headers,
    })
    res.end(JSON.stringify(body))
  }

  createServer((req, res) => {
    if (!hosts.has(req.headers.host)) return json(res, 403, { error: 'Unknown host' })
    const { pathname } = new URL(req.url, 'http://x')
    if (pathname === '/mcp') {
      const { origin } = req.headers
      if (origin && !hosts.has(origin.replace(/^https?:\/\//, ''))) return json(res, 403, { error: 'Unknown origin' })
      const token = /^Bearer (\S+)$/i.exec(req.headers.authorization ?? '')?.[1]
      const user = token && userByToken(token)
      if (!user)
        return limited(`fail ${req.socket.remoteAddress}`, 60)
          ? json(res, 429, { error: 'Too many attempts' })
          : json(
              res,
              401,
              { error: 'Send your access token as "Authorization: Bearer <token>"' },
              { 'www-authenticate': 'Bearer' },
            )
      if (limited(user.id, 240)) return json(res, 429, { error: 'Too many requests' }, { 'retry-after': '60' })
      req.auth = { token, clientId: user.handle, scopes: [], extra: { user } }
      return void mcp(req, res)
    }
    if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' })
    if (pathname === '/api/connection') return json(res, 200, { connected: meta.get('connected') ?? null })
    const open = { 'access-control-allow-origin': '*' }
    if (pathname === '/api/courses')
      return json(
        res,
        200,
        publicPacks().map((p) => ({
          id: packKey(p),
          title: p.title,
          description: p.description,
          author: p.handle,
          published: p.published,
          field: p.guide_live ? JSON.parse(p.guide_live).field : null,
          modules: modulesOf(p).filter((m) => m.live).length,
        })),
        open,
      )
    const key = /^\/api\/courses\/([a-z0-9-]+\/[a-z0-9-]+)$/.exec(pathname)?.[1]
    const pack = key && packByKey(key)
    if (isPublicPack(pack)) return json(res, 200, publicPack(pack), open)
    if (pathname === '/api/status') {
      const s = lastScan()
      return json(res, 200, { lastScan: s?.at ?? null, sources: s?.sources ?? 0 }, open)
    }
    json(res, 404, { error: 'Not found' })
  }).listen(port, '127.0.0.1', () => console.log(`platform on http://127.0.0.1:${port}, MCP at /mcp`))

  const daily = () => {
    if (Date.now() - Date.parse(lastScan()?.at ?? 0) > 24 * 3600e3)
      scan().then(
        (r) => console.log(`scan: ${r.newItems} new items, ${r.failing.length} failing sources`),
        (e) => console.error('scan failed', e),
      )
  }
  daily()
  setInterval(daily, 30 * 60e3)
}
