// The site on this computer: pages, static files, the course apps and the local tutor.
// It is made for one person on one machine. The public site is the static export of ops/export.mjs.
import { createServer } from 'node:http'
import { join } from 'node:path'
import { handleEnglish } from '../courses/english/server/coach.mjs'
import { localPath, splitPath } from '../lib/locales.mjs'
import { PUBLIC, TUTOR } from '../lib/paths.mjs'
import { handleChats } from '../tutor/history.mjs'
import { handleTutor } from '../tutor/tutor.mjs'
import { serveCourse } from './src/http/courses.mjs'
import { cacheFor, fileIn, redirect, send, sendFile, sendText, typeOf } from './src/http/files.mjs'
import { communityId, isPage, renderCommunity, renderPage } from './src/http/pages.mjs'
import { localise } from './src/localise.mjs'
import { connection } from './src/pages/community.mjs'
import { llms, robots, sitemap } from './src/seo/discovery.mjs'
import { skills } from './src/skills.mjs'

const port = Number(process.env.PORT ?? 4319)
const discovery = { '/sitemap.xml': sitemap, '/robots.txt': robots, '/llms.txt': llms }

async function serveApi(req, res, path) {
  if (path === '/api/tutor') return handleTutor(req, res)
  if (path === '/api/tutor/chats' || path.startsWith('/api/tutor/chats/')) return handleChats(req, res, path)
  if (path.startsWith('/api/english/')) return handleEnglish(req, res, path)
  if (path === '/api/connection') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' })
    return res.end(JSON.stringify(await connection()))
  }
  sendText(res, 404, 'Not found')
}

async function serve(req, res) {
  let path
  try {
    path = decodeURIComponent(req.url.split('?')[0])
  } catch {
    res.writeHead(400)
    return res.end()
  }
  if (path.startsWith('/api/')) return serveApi(req, res, path)

  const { lang } = splitPath(path),
    route = splitPath(path).route.replace(/^\/index\.html$/, '/')
  const html = (body) =>
    send(req, res, localise(body, lang, route), { 'content-type': typeOf('.html'), 'cache-control': 'no-cache' })
  if (isPage(route)) return html(await renderPage(route, lang))
  if (route === '/courses' || route === '/courses/') return redirect(res, localPath('/interviews/', lang))
  if (isPage(`${route}/`)) return redirect(res, `${path}/`)

  const community = communityId(route)
  if (community) {
    const body = await renderCommunity(community)
    if (body) return html(body)
    return body === null ? sendText(res, 404, 'Not found') : sendText(res, 502, 'Community interviews are offline')
  }

  if (discovery[path])
    return send(req, res, discovery[path](), { 'content-type': typeOf(path), 'cache-control': 'no-cache' })
  const skill = path.startsWith('/skills/') && skills().find(({ id }) => path === `/skills/${id}.zip`)
  if (skill) return send(req, res, skill.zip(), { 'content-type': typeOf('.zip'), 'cache-control': 'no-cache' })

  const asset = fileIn(PUBLIC, path)
  if (asset) return sendFile(req, res, asset, cacheFor(path))
  const widget = path.startsWith('/tutor/') && fileIn(join(TUTOR, 'dist'), path.slice('/tutor'.length))
  if (widget) return sendFile(req, res, widget)
  serveCourse(req, res, path)
}

createServer((req, res) =>
  serve(req, res).catch((e) => {
    console.error(`${req.method} ${req.url}:`, e)
    if (!res.headersSent) sendText(res, 500, 'The server failed. See its log.')
  }),
).listen(port, '127.0.0.1', () => console.log(`Break the Wheel on http://127.0.0.1:${port}`))
