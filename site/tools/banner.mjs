// Draws the moving banners. Needs Google Chrome and img2webp:
// node site/tools/banner.mjs                     the README, into .github/banner.webp
// node site/tools/banner.mjs pack <file.webp>    the pack, for the page of the organization on GitHub
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { PUBLIC, ROOT } from '../../lib/paths.mjs'

const [scene = 'wheel', target = join(ROOT, '.github', 'banner.webp')] = process.argv.slice(2)
const work = mkdtempSync(join(tmpdir(), 'banner-'))
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const url = (...p) => pathToFileURL(join(PUBLIC, ...p)).href,
  image = (n) => url('images', `${n}.webp`)
// The gallop has 24 frames. The wheel has 8 spokes, so an eighth of a turn closes the loop.
const FRAMES = 24,
  W = 1400,
  H = 560
const runner = (coat, i, x, y, w) =>
  `<i style="left:${x}px;top:${y}px;width:${w}px;height:${(w * 277) / 455}px;background:url(${image(`wolf-${coat}`)}) ${-(i % 7) * w}px ${(-Math.floor(i / 7) * w * 277) / 455}px/${w * 7}px auto"></i>`
const clouds = `<img src="${image('climb-cloud2')}" style="left:430px;top:440px;width:330px;opacity:.07"><img src="${image('climb-cloud')}" style="left:1130px;top:30px;width:240px;opacity:.09">`
const PACK = [
  ['pal-3', 5, 610, 120, 215],
  ['pal-5', 15, 830, 60, 215],
  ['pal-1', 10, 690, 285, 255],
  ['pal-2', 20, 905, 215, 255],
  ['wolf', 0, 985, 330, 340],
]
const scenes = {
  wheel: (i) => `${clouds}
<div style="left:72px;top:112px"><h1>Break<br>the wheel.</h1><p>Learn a job, practise its interview, then build your own.</p></div>
<img src="${image('climb-summit')}" style="left:1000px;top:215px;width:380px">
<img src="${image('climb-wheel')}" style="left:640px;top:75px;width:410px;rotate:${(-45 * i) / FRAMES}deg">
${runner('wolf', i, 675, 253, 330)}`,
  pack: (i) => `${clouds}
<div style="left:72px;top:112px"><h1>Come run<br>with us.</h1><p>Nobody leaves the wheel alone. Add what you know.</p></div>
${PACK.map(([coat, late, x, y, w]) => runner(coat, (i + late) % FRAMES, x, y, w)).join('')}`,
}
const page = (i) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:D;src:url(${url('fonts', 'display.woff2')})}@font-face{font-family:S;src:url(${url('fonts', 'sans.woff2')})}
*{margin:0}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#192036;color:#f5f7fd}
img,i,div{position:absolute}h1{font:800 118px/.94 D;letter-spacing:-.04em}p{font:500 30px/1.4 S;color:#aab5d6;margin-top:28px;width:500px}
</style>
${scenes[scene](i)}`

const shots = []
for (let i = 0; i < FRAMES; i++) {
  const html = join(work, `${i}.html`),
    png = join(work, `${i}.png`)
  writeFileSync(html, page(i))
  execFileSync(
    CHROME,
    [
      '--headless=new',
      '--hide-scrollbars',
      '--allow-file-access-from-files',
      `--user-data-dir=${join(work, 'profile')}`,
      `--window-size=${W},${H}`,
      `--screenshot=${png}`,
      pathToFileURL(html).href,
    ],
    { stdio: 'ignore' },
  )
  shots.push(png)
}
execFileSync('img2webp', ['-loop', '0', '-lossy', '-q', '72', '-m', '6', '-d', '40', ...shots, '-o', resolve(target)], {
  stdio: 'ignore',
})
rmSync(work, { recursive: true, force: true })
