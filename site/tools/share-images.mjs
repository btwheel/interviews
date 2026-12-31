// Renders the link previews into site/public/og with the Chrome on this computer.
// Run it after adding a job, a business, a course or a language:
//   node site/tools/share-images.mjs [name or name-language ...]
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { courses } from '../../lib/courses.mjs'
import { businessIds, departmentOf, districtOf, readGuide, roleIds } from '../../lib/guides.mjs'
import { LANGS, SOURCE, fill, messages } from '../../lib/locales.mjs'
import { PUBLIC } from '../../lib/paths.mjs'
import { esc } from '../src/html.mjs'

const out = join(PUBLIC, 'og')
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const url = (...p) => pathToFileURL(join(PUBLIC, ...p)).href

const grounds = {
  night: { bg: '#192036', ink: '#f5f7fd', soft: '#aab5d6', chip: '#2a3457', cloud: 0.09 },
  day: { bg: '#dbe5fd', ink: '#192036', soft: '#414d74', chip: '#f5f7fd', cloud: 0.9 },
  mint: { bg: '#d3eee2', ink: '#132a24', soft: '#35594e', chip: '#f4fbf8', cloud: 0.9 },
  sand: { bg: '#fdeccd', ink: '#2b2013', soft: '#65502f', chip: '#fff9ee', cloud: 0.9 },
  rose: { bg: '#fbe0dc', ink: '#331a1c', soft: '#70433f', chip: '#fff6f4', cloud: 0.9 },
}

// Each scene: one object of the hero, and one wolf frame (column, row on the 7 by 11 sheet).
const object = (name, w, h, left, top, width) => ({ name, w, h, left, top, width })
const wolf = (frame, left, top, width, name = 'wolf') => ({ frame, left, top, width, name })
const scenes = {
  leap: { objects: [object('wheel', 880, 880, 680, 70, 500)], wolves: [wolf(9, 625, 285, 560)] },
  steps: { objects: [object('work', 1040, 840, 640, 150, 540)], wolves: [wolf(58, 600, 55, 390)] },
  howl: {
    objects: [object('orb', 280, 280, 900, 90, 230), object('cloud', 0, 0, 640, 430, 540)],
    wolves: [wolf(76, 600, 225, 450)],
  },
  city: { objects: [object('summit', 2028, 1352, 590, 165, 640)], wolves: [wolf(61, 570, 160, 370)] },
  doors: { objects: [object('doors', 1080, 920, 700, 120, 470)], wolves: [wolf(44, 615, 360, 450)] },
  network: {
    objects: [object('network', 1200, 920, 670, 150, 520)],
    wolves: [wolf(58, 610, 385, 350), wolf(60, 890, 40, 270, 'pal-5')],
  },
  trust: { objects: [object('trust', 1040, 940, 690, 120, 490)], wolves: [wolf(62, 610, 350, 390)] },
  know: { objects: [object('know', 1040, 840, 660, 150, 520)], wolves: [wolf(45, 600, 40, 440)] },
  bridge: { objects: [object('bridge', 2320, 800, 625, 330, 570)], wolves: [wolf(10, 660, 130, 520)] },
}

const card = (c) => {
  const g = grounds[c.ground],
    scene = scenes[c.scene]
  const art = scene.objects
    .map(
      (o) =>
        `<img src="${url('images', `climb-${o.name}.webp`)}" style="left:${o.left}px;top:${o.top}px;width:${o.width}px">`,
    )
    .join('')
  const pack = scene.wolves
    .map((w) => {
      const h = (w.width * 277) / 455,
        col = w.frame % 7,
        row = Math.floor(w.frame / 7)
      return `<i style="left:${w.left}px;top:${w.top}px;width:${w.width}px;height:${h}px;background:url('${url('images', `wolf-${w.name}.webp`)}') ${-col * w.width}px ${-row * h}px / ${w.width * 7}px ${h * 11}px"></i>`
    })
    .join('')
  return `<!doctype html><html lang="${c.lang}"><meta charset="utf-8"><style>
@font-face{font-family:D;src:url(${url('fonts', 'display.woff2')});font-weight:800}
@font-face{font-family:S;src:url(${url('fonts', 'sans.woff2')});font-weight:400 600}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:${g.bg};color:${g.ink};font-family:S;position:relative}
img,i{position:absolute;display:block}
.cloud{opacity:${g.cloud}}
.brand{position:absolute;left:68px;top:52px;display:flex;align-items:center;gap:14px;font:800 34px/1 D;letter-spacing:-.02em}
.brand img{position:static;width:56px;height:56px}
.text{position:absolute;left:68px;top:150px;width:${c.wide ?? 560}px;height:430px;display:flex;flex-direction:column;justify-content:center;z-index:2}
h1{font:800 88px/.98 D;letter-spacing:-.035em;text-wrap:balance}
p{font:500 29px/1.38 S;color:${g.soft};margin-top:24px;text-wrap:pretty}
.chips{display:flex;gap:10px;margin-top:28px}
.chips span{background:${g.chip};border-radius:99px;padding:11px 20px;font:600 22px/1 S;white-space:nowrap}
.chips span:first-child{background:#ffc23d;color:#192036}
</style><body>
<img class="cloud" src="${url('images', 'climb-cloud.webp')}" style="left:900px;top:30px;width:250px">
<img class="cloud" src="${url('images', 'climb-cloud2.webp')}" style="left:540px;top:520px;width:300px">
${art}${pack}
<div class="brand"><img src="${url('favicon.svg')}">Break the Wheel</div>
<div class="text"><h1>${esc(c.title)}</h1><p>${esc(c.line)}</p>${c.chips ? `<div class="chips">${c.chips.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : ''}</div>
</body></html>`
}

// The words of each image are in locales/<lang>/messages.json under shareImages.
const pages = {
  home: ['day', 'leap'],
  mission: ['night', 'network'],
  how: ['sand', 'steps'],
  ai: ['night', 'howl'],
  study: ['sand', 'know'],
  company: ['night', 'city'],
  roles: ['night', 'doors'],
  interviews: ['day', 'know'],
  business: ['mint', 'bridge'],
  contribute: ['night', 'network'],
  privacy: ['night', 'know'],
  terms: ['night', 'know'],
}
// The scene and the ground follow the district of the job, so jobs of one department look alike.
const districtLooks = {
  steer: ['night', 'steps'],
  keep: ['rose', 'network'],
  make: ['day', 'know'],
  sell: ['sand', 'doors'],
  run: ['mint', 'trust'],
}
const courseLooks = {
  business: ['night', 'steps'],
  engineering: ['day', 'know'],
  ai: ['night', 'howl'],
  language: ['rose', 'network'],
}
const businessScenes = ['bridge', 'network', 'trust', 'steps', 'city']

const cardsIn = (lang) => {
  const { districts, shareImages: words } = messages(lang)
  return [
    ...Object.entries(pages).map(([name, [ground, scene]]) => ({
      name,
      lang,
      ground,
      scene,
      title: words.pages[name].title,
      line: fill(words.pages[name].line, { n: roleIds().length }),
    })),
    ...roleIds().map((id) => {
      const { title, line, rounds, questions } = readGuide('roles', id, lang),
        district = districtOf(departmentOf(id)).id,
        [ground, scene] = districtLooks[district]
      return {
        name: `role-${id}`,
        lang,
        ground,
        scene,
        title,
        line,
        chips: [
          districts[district],
          fill(words.rounds, { n: rounds.length }),
          fill(words.questions, { n: questions.length }),
        ],
      }
    }),
    ...businessIds().map((id, n) => {
      const { title, line } = readGuide('business', id, lang)
      return {
        name: `business-${id}`,
        lang,
        ground: n % 2 ? 'sand' : 'mint',
        scene: businessScenes[n % businessScenes.length],
        title,
        line,
        chips: [words.ownBusiness, words.oneWeekTest],
      }
    }),
  ]
}
// Course apps have English addresses only, so they need the English image only.
const courseCards = courses().map(({ slug, kind, title, line }) => {
  const [ground, scene] = courseLooks[kind] ?? courseLooks.engineering
  return { name: `course-${slug}`, lang: SOURCE, ground, scene, title, line, chips: ['Full course', 'Free'] }
})
const cards = [...LANGS.flatMap(cardsIn), ...courseCards]

const only = process.argv.slice(2)
const work = mkdtempSync(join(tmpdir(), 'og-'))
const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${work}`,
    '--allow-file-access-from-files',
    '--no-first-run',
    '--hide-scrollbars',
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] },
)
try {
  const port = await new Promise((ok, no) => {
    let log = ''
    chrome.stderr.on('data', (d) => {
      log += d
      const m = /ws:\/\/127\.0\.0\.1:(\d+)\//.exec(log)
      if (m) ok(m[1])
    })
    chrome.on('exit', () => no(new Error(`Chrome stopped: ${log}`)))
  })
  const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page')
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((ok, no) => {
    ws.onopen = ok
    ws.onerror = no
  })
  const waiting = new Map()
  let loaded,
    next = 0
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data)
    if (m.method === 'Page.loadEventFired') loaded?.()
    if (m.id) {
      const [ok, no] = waiting.get(m.id)
      waiting.delete(m.id)
      m.error ? no(new Error(m.error.message)) : ok(m.result)
    }
  }
  const send = (method, params = {}) =>
    new Promise((ok, no) => {
      waiting.set(++next, [ok, no])
      ws.send(JSON.stringify({ id: next, method, params }))
    })
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false })
  mkdirSync(out, { recursive: true })
  let done = 0,
    biggest = 0
  for (const c of cards.filter((c) => !only.length || only.includes(c.name) || only.includes(`${c.name}-${c.lang}`))) {
    const file = join(work, 'card.html')
    writeFileSync(file, card(c))
    const load = new Promise((ok) => (loaded = ok))
    await send('Page.navigate', { url: pathToFileURL(file).href })
    await load
    // Long job names shrink until the text block fits.
    await send('Runtime.evaluate', {
      awaitPromise: true,
      expression: `(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((i) => i.decode()))
      const box = document.querySelector('.text'), h = box.querySelector('h1')
      const tall = () => [...box.children].reduce((n, e) => n + e.offsetHeight + parseFloat(getComputedStyle(e).marginTop), 0)
      for (let size = 88; size > 44 && (h.scrollWidth > h.clientWidth || h.offsetHeight > size * 3.1 || tall() > 430); size -= 4) h.style.fontSize = size - 4 + 'px'
    })()`,
    })
    let shot,
      quality = 86
    do {
      shot = Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality })).data, 'base64')
      quality -= 6
    } while (shot.length > 80_000 && quality > 50)
    writeFileSync(join(out, `${c.name}-${c.lang}.jpg`), shot)
    biggest = Math.max(biggest, shot.length)
    done++
  }
  console.log(`${done} images, largest ${Math.round(biggest / 1000)} KB`)
  ws.close()
} finally {
  const gone = new Promise((ok) => chrome.once('exit', ok))
  chrome.kill()
  await gone
  rmSync(work, { recursive: true, force: true })
}
