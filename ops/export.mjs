// Writes the public site to out/: every page as a file, the course apps, the lessons for the MCP server.
// node ops/export.mjs https://<your domain>
import { spawn } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..'), out = join(root, 'out'), port = 4391
const site = process.argv[2]
if (!/^https?:\/\/[^/]+$/.test(site ?? '')) { console.error('Give the address of the site: node ops/export.mjs https://<your domain>'); process.exit(1) }
Object.assign(process.env, { SITE_URL: site, MCP_URL: `${site}/mcp`, HOSTED: '1', PORT: String(port) })
const { publicRoutes, courses } = await import('../site/routes.mjs')
const { buildLibrary } = await import('../mcp/build.mjs')
const { skills } = await import('../site/skills.mjs')

const save = (path, body) => { const to = join(out, path); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, body) }
rmSync(out, { recursive: true, force: true })

const server = spawn(process.execPath, [join(root, 'server.mjs')], { env: process.env, stdio: ['ignore', 'ignore', 'inherit'] })
const from = `http://127.0.0.1:${port}`
try {
  for (let i = 0; ; i++) { if (await fetch(from).then((r) => r.ok, () => false)) break; if (i > 50) throw new Error('The server did not start.'); await new Promise((r) => setTimeout(r, 100)) }
  const get = async (path) => { const r = await fetch(from + path, { redirect: 'manual' }); if (r.status !== 200) throw new Error(`${path} answered ${r.status}`); return r }

  for (const w of courses()) cpSync(join(root, w.slug, w.app), join(out, w.slug), { recursive: true })
  const pages = publicRoutes().map((p) => p.path)
  for (let i = 0; i < pages.length; i += 8) await Promise.all(pages.slice(i, i + 8).map(async (path) => save(`${path}index.html`, (await (await get(path)).text()).replace('<html ', '<html data-hosted '))))
  for (const f of ['sitemap.xml', 'robots.txt', 'llms.txt']) save(f, await (await get(`/${f}`)).text())

  const own = join(root, 'site')
  for (const f of readdirSync(own)) if (/\.(css|js|svg|png|ico|webmanifest)$/.test(f)) cpSync(join(own, f), join(out, f))
  for (const d of ['images', 'fonts']) cpSync(join(own, d), join(out, d), { recursive: true })
  cpSync(join(own, 'og', 'img'), join(out, 'og'), { recursive: true })
  cpSync(join(root, 'tutor', 'dist'), join(out, 'tutor'), { recursive: true })
  for (const s of skills()) save(`skills/${s.id}.zip`, s.zip())
  save('404.html', (await (await get('/')).text()).replace(/<main>[\s\S]*<\/main>/, '<main><section class="own wrap"><h1>This page does not exist.</h1><p>The address may be old.</p><p><a class="btn" href="/">Go to the first page</a></p></section></main>').replace(/<style>(?:(?!<\/style>)[\s\S])*hero[\s\S]*?<\/style>|<script type="module">[\s\S]*?<\/script>/g, '').replace(/<link rel="(canonical|alternate)"[^>]*>\n?/g, '').replace(/<script[^>]*src="\/landing\.js"[^>]*><\/script>\n?/g, '').replace(/<title>[^<]*<\/title>/, '<title>This page does not exist | Break the Wheel</title>\n<meta name="robots" content="noindex">'))
  save('_headers', `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
  Strict-Transport-Security: max-age=31536000
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
${courses().map((w) => `/${w.slug}/assets/*\n  Cache-Control: public, max-age=31536000, immutable`).join('\n')}
/images/*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800
/og/*
  Cache-Control: public, max-age=86400
/library/*
  X-Robots-Tag: noindex
`)
  const lib = buildLibrary(out)

  const all = readdirSync(out, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name))
  const broken = new Set()
  for (const f of all.filter((x) => x.endsWith('.html'))) {
    const html = readFileSync(f, 'utf8')
    for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"#?]*)[^"]*"/g)) {
      const to = join(out, decodeURIComponent(href))
      if (href !== '/mcp' && !existsSync(extname(href) ? to : join(to, 'index.html'))) broken.add(`${f.slice(out.length)} -> ${href}`)
    }
    if (/127\.0\.0\.1:43/.test(html.replace(/<(pre|script)[\s\S]*?<\/\1>/g, ''))) broken.add(`${f.slice(out.length)} names a local address`)
  }
  const size = all.reduce((n, f) => n + statSync(f).size, 0), big = all.filter((f) => statSync(f).size > 25 * 2 ** 20)
  console.log(`${pages.length} pages, ${all.length} files, ${(size / 2 ** 20).toFixed(1)} MB, ${lib.files} lessons, index ${(lib.index / 1024).toFixed(0)} KB`)
  if (all.length > 20_000 || big.length) broken.add(`over the free limits of Cloudflare: ${all.length} files, too big: ${big.join(', ') || 'none'}`)
  if (broken.size) { console.error([...broken].slice(0, 40).join('\n')); process.exitCode = 1 }
} finally { server.kill() }
