import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync, createReadStream } from 'node:fs'
import { join, resolve, extname, sep } from 'node:path'
import { handleTutor } from './tutor/tutor.mjs'
import { handleChats } from './tutor/history.mjs'
import { handleEnglish } from './english/server/coach.mjs'
import { ai, how, hub, landing, mission, workspaces } from './site/render.mjs'
import { communityCourse, communityList, connection } from './site/community.mjs'
import { companyMap } from './site/company.mjs'
import { businessIndex, businessPage, hasBusiness } from './site/business.mjs'
import { hasRole, rolePage, rolesIndex } from './site/roles.mjs'
import { localise } from './site/i18n.mjs'
import { llms, robots, seo, sitemap } from './site/seo.mjs'
import { skills } from './site/skills.mjs'
import { cacheFor, send, sendFile } from './site/send.mjs'

const root = resolve(import.meta.dirname)
const port = Number(process.env.PORT ?? 4319)
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
  '.webp': 'image/webp', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg', '.vtt': 'text/vtt', '.pdf': 'application/pdf', '.data': 'application/octet-stream', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.jpg': 'image/jpeg', '.xml': 'application/xml; charset=utf-8', '.webmanifest': 'application/manifest+json',
}

createServer(async (req, res) => {
  let path
  try { path = decodeURIComponent(req.url.split('?')[0]) } catch { res.writeHead(400); return res.end() }
  if (path === '/api/tutor') return handleTutor(req, res)
  if (path === '/api/tutor/chats' || path.startsWith('/api/tutor/chats/')) return handleChats(req, res, path)
  if (path === '/api/connection') { res.writeHead(200, { 'content-type': types['.json'], 'cache-control': 'no-store' }); return res.end(JSON.stringify(await connection())) }
  if (path.startsWith('/api/english/')) return handleEnglish(req, res, path)
  const [, prefix, route] = /^(\/tr(?=\/|$))?(.*)$/.exec(path), lang = prefix ? 'tr' : 'en'
  const html = (body) => send(req, res, localise(body, lang, route), { 'content-type': types['.html'], 'cache-control': 'no-cache' })
  const made = { '/sitemap.xml': sitemap, '/robots.txt': robots, '/llms.txt': llms }[path]
  if (made) return send(req, res, made(), { 'content-type': types[extname(path)], 'cache-control': 'no-cache' })
  if (route === '/' || route === '/index.html') return html(landing(lang))
  if (route === '/mission/') return html(mission())
  if (route === '/how/') return html(how(lang))
  if (route === '/ai/') return html(ai(lang))
  if (route === '/interviews/') return html(hub(workspaces(), await communityList(), lang))
  if (route === '/courses' || route === '/courses/') { res.writeHead(301, { location: `${prefix ?? ''}/interviews/` }); return res.end() }
  if (route === '/company/') return html(companyMap(lang))
  if (route === '/roles/') return html(rolesIndex(lang))
  if (route === '/business/') return html(businessIndex(lang))
  const shop = /^\/business\/([a-z-]+)(\/?)$/.exec(route), isShop = shop && hasBusiness(shop[1])
  if (isShop && shop[2]) return html(businessPage(shop[1], lang))
  const role = /^\/(roles|interviews)\/([a-z-]+)(\/?)$/.exec(route), isRole = role && hasRole(role[2])
  if (isRole && role[3]) return html(rolePage(role[2], lang, role[1] === 'interviews'))
  if (['', '/interviews', '/company', '/roles', '/how', '/ai', '/business', '/mission'].includes(route) || isRole || isShop) { res.writeHead(301, { location: `${path}/` }); return res.end() }
  const course = /^\/community\/([a-z0-9-]+\/[a-z0-9-]+)$/.exec(route)?.[1]
  if (course) {
    const body = await communityCourse(course).catch((e) => { console.error('community course:', e.message); return undefined })
    if (body) return html(body)
    res.writeHead(body === null ? 404 : 502, { 'content-type': types['.txt'] })
    return res.end(body === null ? 'Not found' : 'Community interviews are offline')
  }
  if (/^\/(fonts\/(display|sans)\.woff2|favicon\.ico|apple-touch-icon\.png|icon-(192|512|maskable)\.png|manifest\.webmanifest|og\/[\w-]+\.jpg)$/.test(path)) {
    const asset = join(root, 'site', path.replace(/^\/og\//, '/og/img/'))
    if (existsSync(asset)) return sendFile(req, res, asset, { 'content-type': types[extname(asset)], 'cache-control': cacheFor(path) })
  }
  if (/^\/(favicon\.svg|(nav|landing|company|roles|business|climb|app|mission)\.css|(landing|page|how|hub|climb|copy|company|roles|business|wolf|mission)\.js)$|^\/images\/[\w-]+\.webp$/.test(path)) {
    const asset = join(root, 'site', path)
    if (existsSync(asset)) return sendFile(req, res, asset, { 'content-type': types[extname(asset)], 'cache-control': cacheFor(path) })
  }
  if (path === '/tutor/widget.js' || path === '/tutor/widget.css') {
    const asset = join(root, 'tutor/dist', path.slice(7))
    if (existsSync(asset)) return sendFile(req, res, asset, { 'content-type': types[extname(asset)], 'cache-control': 'no-cache' })
  }
  const skill = /^\/skills\/([a-z-]+)\.zip$/.exec(path) && skills().find((s) => path === `/skills/${s.id}.zip`)
  if (skill) { res.writeHead(200, { 'content-type': 'application/zip', 'cache-control': 'no-cache' }); return res.end(skill.zip()) }
  const [, slug, ...rest] = path.split('/')
  const ws = workspaces().find((w) => w.slug === slug)
  if (!ws) { res.writeHead(404, { 'content-type': types['.txt'] }); return res.end('Not found') }
  if (rest.length === 0) { res.writeHead(301, { location: `/${slug}/` }); return res.end() }
  const base = resolve(root, slug, ws.app)
  let file = resolve(base, rest.join('/') || 'index.html')
  if (file !== base && !file.startsWith(base + sep)) { res.writeHead(403); return res.end() }
  if (!existsSync(file) || statSync(file).isDirectory()) {
    if (extname(file)) { res.writeHead(404, { 'content-type': types['.txt'] }); return res.end('Not found') }
    file = join(base, 'index.html')
  }
  if (!existsSync(file)) { res.writeHead(503, { 'content-type': types['.txt'] }); return res.end('Workspace not built yet') }
  const hashed = file.includes(`${sep}assets${sep}`)
  const headers = {
    'content-type': types[extname(file)] ?? 'application/octet-stream',
    'cache-control': hashed ? 'public, max-age=31536000, immutable' : 'no-cache',
  }
  if (file === join(base, 'index.html')) return send(req, res, seo(readFileSync(file, 'utf8'), 'en', `/${slug}/`), headers)
  if (/\.(js|css|json|svg|wasm)$/.test(file)) return sendFile(req, res, file, headers)
  res.writeHead(200, headers)
  createReadStream(file).pipe(res)
}).listen(port, '127.0.0.1', () => console.log(`interview hub on http://127.0.0.1:${port}`))
