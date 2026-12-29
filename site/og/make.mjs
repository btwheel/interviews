// Renders the share images into og/img with the Chrome on this computer. Run after adding a job,
// a business guide or a course:  node site/og/make.mjs [name ...]
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { districts } from '../company/town.mjs'
import { esc } from '../esc.mjs'
import { businesses, courses, jobs } from '../routes.mjs'
import { roles } from '../roles/list.mjs'
import { catalogue } from '../tracks.mjs'

const site = resolve(import.meta.dirname, '..')
const out = join(import.meta.dirname, 'img')
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const url = (...p) => pathToFileURL(join(site, ...p)).href
const json = (...p) => JSON.parse(readFileSync(join(site, ...p), 'utf8'))
const guide = (kind, id, lang) => json(kind, lang === 'tr' && existsSync(join(site, kind, 'tr', `${id}.json`)) ? `tr/${id}.json` : `${id}.json`)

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
  howl: { objects: [object('orb', 280, 280, 900, 90, 230), object('cloud', 0, 0, 640, 430, 540)], wolves: [wolf(76, 600, 225, 450)] },
  city: { objects: [object('summit', 2028, 1352, 590, 165, 640)], wolves: [wolf(61, 570, 160, 370)] },
  doors: { objects: [object('doors', 1080, 920, 700, 120, 470)], wolves: [wolf(44, 615, 360, 450)] },
  network: { objects: [object('network', 1200, 920, 670, 150, 520)], wolves: [wolf(58, 610, 385, 350), wolf(60, 890, 40, 270, 'pal-5')] },
  trust: { objects: [object('trust', 1040, 940, 690, 120, 490)], wolves: [wolf(62, 610, 350, 390)] },
  know: { objects: [object('know', 1040, 840, 660, 150, 520)], wolves: [wolf(45, 600, 40, 440)] },
  bridge: { objects: [object('bridge', 2320, 800, 625, 330, 570)], wolves: [wolf(10, 660, 130, 520)] },
}

const card = (c) => {
  const g = grounds[c.ground], scene = scenes[c.scene]
  const art = scene.objects.map((o) => `<img src="${url('images', `climb-${o.name}.webp`)}" style="left:${o.left}px;top:${o.top}px;width:${o.width}px">`).join('')
  const pack = scene.wolves.map((w) => {
    const h = w.width * 277 / 455, col = w.frame % 7, row = Math.floor(w.frame / 7)
    return `<i style="left:${w.left}px;top:${w.top}px;width:${w.width}px;height:${h}px;background:url('${url('images', `wolf-${w.name}.webp`)}') ${-col * w.width}px ${-row * h}px / ${w.width * 7}px ${h * 11}px"></i>`
  }).join('')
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

const pages = {
  home: ['day', 'leap', ['Break the wheel.', 'Learn a job, practise its interview with AI, then build your own.'], ['Çarkı kır.', 'Bir iş öğren, mülakatını AI ile çalış, sonra kendi işini kur.']],
  mission: ['night', 'network', ['You were not born to run in a wheel.', 'Change jobs, meet people, earn trust, build your own.'], ['Çarkta koşmak için doğmadın.', 'İş değiştir, insan tanı, güven kazan, kendi işini kur.']],
  how: ['sand', 'steps', ['Four steps to a clear answer.', 'Learn how the job thinks. Do the work. Say why. Know where you stand.'], ['Net cevaba dört adım.', 'İşin mantığını öğren. İşi yap. Nedenini anlat. Yerini bil.']],
  ai: ['night', 'howl', ['Same AI. Better question.', 'Learn the words of the field, then check what AI answers.'], ['Aynı AI. Daha iyi soru.', 'İşin kelimelerini öğren, sonra AI\'ın cevabını denetle.']],
  company: ['night', 'city', ['See the whole company.', 'Every department: its words, its questions and its sources.'], ['Şirketin tamamını gör.', 'Her departman: kelimeleri, soruları ve kaynakları.']],
  roles: ['night', 'doors', ['Behind every door, an interview.', `${jobs().length} jobs, each with its rounds, questions and a real case.`], ['Her kapının arkasında bir mülakat.', `${jobs().length} iş; her birinde turlar, sorular ve gerçek bir vaka.`]],
  interviews: ['day', 'know', ['Choose your next job.', 'Practise with your own Claude, one question at a time.'], ['Sıradaki işini seç.', 'Kendi Claude\'unla, her seferinde tek soruyla çalış.']],
  business: ['mint', 'bridge', ['Open your own company.', 'Pick a business and test it with a real person in one week.'], ['Kendi şirketini kur.', 'Bir iş seç ve bir haftada gerçek bir insanla dene.']],
}

// The scene and the ground follow the district of the job, so jobs of one department look alike.
const looks = { steer: ['night', 'steps'], keep: ['rose', 'network'], make: ['day', 'know'], sell: ['sand', 'doors'], run: ['mint', 'trust'] }
const districtOf = (id) => districts.find((d) => d.rooms.some((room) => roles[room]?.includes(id)))
const kinds = { business: ['night', 'steps'], engineering: ['day', 'know'], ai: ['night', 'howl'], language: ['rose', 'network'] }
const bizScenes = ['bridge', 'network', 'trust', 'steps', 'city']

const cards = []
for (const [i, lang] of ['en', 'tr'].entries()) {
  const tr = lang === 'tr'
  for (const [name, [ground, scene, ...text]] of Object.entries(pages)) cards.push({ name, lang, ground, scene, title: text[i][0], line: text[i][1] })
  for (const id of jobs()) {
    const r = guide('roles', id, lang), d = districtOf(id), [ground, scene] = looks[d.id]
    cards.push({ name: `role-${id}`, lang, ground, scene, title: r.title, line: r.line, chips: tr ? [d[lang], `${r.rounds.length} tur`, `${r.questions.length} soru`] : [d[lang], `${r.rounds.length} rounds`, `${r.questions.length} questions`] })
  }
  businesses().forEach((id, n) => {
    const b = guide('business', id, lang)
    cards.push({ name: `business-${id}`, lang, ground: n % 2 ? 'sand' : 'mint', scene: bizScenes[n % bizScenes.length], title: b.title, line: b.line, chips: tr ? ['Kendi işin', 'Bir haftalık deneme'] : ['Your own business', 'One week test'] })
  })
  for (const w of courses()) {
    const t = catalogue[w.slug], [ground, scene] = kinds[t?.kind] ?? kinds.engineering
    // Course apps are in English, so only the English image is used.
    if (!tr) cards.push({ name: `course-${w.slug}`, lang, ground, scene, title: t?.title ?? w.title, line: t?.line ?? w.role, chips: ['Full course', 'Free'] })
  }
}

const only = process.argv.slice(2)
const work = mkdtempSync(join(tmpdir(), 'og-'))
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${work}`, '--allow-file-access-from-files', '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
try {
  const port = await new Promise((ok, no) => {
    let log = ''
    chrome.stderr.on('data', (d) => { log += d; const m = /ws:\/\/127\.0\.0\.1:(\d+)\//.exec(log); if (m) ok(m[1]) })
    chrome.on('exit', () => no(new Error(`Chrome stopped: ${log}`)))
  })
  const target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page')
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no })
  const waiting = new Map()
  let loaded, next = 0
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data)
    if (m.method === 'Page.loadEventFired') loaded?.()
    if (m.id) { const [ok, no] = waiting.get(m.id); waiting.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result) }
  }
  const send = (method, params = {}) => new Promise((ok, no) => { waiting.set(++next, [ok, no]); ws.send(JSON.stringify({ id: next, method, params })) })
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false })
  mkdirSync(out, { recursive: true })
  let done = 0, biggest = 0
  for (const c of cards.filter((c) => !only.length || only.includes(c.name))) {
    const file = join(work, 'card.html')
    writeFileSync(file, card(c))
    const load = new Promise((ok) => (loaded = ok))
    await send('Page.navigate', { url: pathToFileURL(file).href })
    await load
    // Long job names shrink until the text block fits.
    await send('Runtime.evaluate', { awaitPromise: true, expression: `(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map((i) => i.decode()))
      const box = document.querySelector('.text'), h = box.querySelector('h1')
      const tall = () => [...box.children].reduce((n, e) => n + e.offsetHeight + parseFloat(getComputedStyle(e).marginTop), 0)
      for (let size = 88; size > 44 && (h.scrollWidth > h.clientWidth || h.offsetHeight > size * 3.1 || tall() > 430); size -= 4) h.style.fontSize = size - 4 + 'px'
    })()` })
    let shot, quality = 86
    do { shot = Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality })).data, 'base64'); quality -= 6 } while (shot.length > 80_000 && quality > 50)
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
