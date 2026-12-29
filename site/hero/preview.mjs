// node site/hero/preview.mjs shows the hero alone on http://127.0.0.1:4340
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { PUBLIC } from '../../lib/paths.mjs'

const here = import.meta.dirname
const file = (n) => readFileSync(join(here, n), 'utf8')
createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost')
  if (/^\/images\/[\w-]+\.webp$/.test(pathname))
    return res.writeHead(200, { 'content-type': 'image/webp' }).end(readFileSync(join(PUBLIC, pathname)))
  if (req.url === '/wolf.js')
    return res.writeHead(200, { 'content-type': 'text/javascript' }).end(readFileSync(join(PUBLIC, 'wolf.js')))
  res
    .writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
    .end(
      `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Hero</title><link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@800&f[]=switzer@400,500,600&display=swap"><style>:root{--paper:oklch(98.6% .002 250);--card:white;--ink:oklch(19% .014 255);--ink-2:oklch(35% .014 255);--muted:oklch(50% .014 255);--rule:oklch(90% .004 250)}*{box-sizing:border-box}body{margin:0;font-family:Switzer,sans-serif;background:var(--paper);color:var(--ink)}${file('hero.css')}</style>${file('hero.html')}<script type="module">${file('hero.js')}</script>`,
    )
}).listen(4340, '127.0.0.1')
