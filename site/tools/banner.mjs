// Draws the moving banner of the README into .github/banner.webp. Needs Google Chrome and img2webp:
// node site/tools/banner.mjs
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { PUBLIC, ROOT } from '../../lib/paths.mjs'

const out = join(ROOT, '.github'),
  work = mkdtempSync(join(tmpdir(), 'banner-'))
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const url = (...p) => pathToFileURL(join(PUBLIC, ...p)).href,
  image = (n) => url('images', `${n}.webp`)
// The gallop has 24 frames. The wheel has 8 spokes, so an eighth of a turn closes the loop.
const FRAMES = 24,
  W = 1400,
  H = 560,
  wolf = 330
const page = (i) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:D;src:url(${url('fonts', 'display.woff2')})}@font-face{font-family:S;src:url(${url('fonts', 'sans.woff2')})}
*{margin:0}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#192036;color:#f5f7fd}
img,i,div{position:absolute}h1{font:800 118px/.94 D;letter-spacing:-.04em}p{font:500 30px/1.4 S;color:#aab5d6;margin-top:28px;width:500px}
</style>
<img src="${image('climb-cloud2')}" style="left:430px;top:440px;width:330px;opacity:.07"><img src="${image('climb-cloud')}" style="left:1130px;top:30px;width:240px;opacity:.09">
<div style="left:72px;top:112px"><h1>Break<br>the wheel.</h1><p>Learn a job, practise its interview, then build your own.</p></div>
<img src="${image('climb-summit')}" style="left:1000px;top:215px;width:380px">
<img src="${image('climb-wheel')}" style="left:640px;top:75px;width:410px;rotate:${(-45 * i) / FRAMES}deg">
<i style="left:675px;top:253px;width:${wolf}px;height:${(wolf * 277) / 455}px;background:url(${image('wolf-wolf')}) ${-(i % 7) * wolf}px ${(-Math.floor(i / 7) * wolf * 277) / 455}px/${wolf * 7}px auto"></i>`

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
mkdirSync(out, { recursive: true })
execFileSync(
  'img2webp',
  ['-loop', '0', '-lossy', '-q', '72', '-m', '6', '-d', '40', ...shots, '-o', join(out, 'banner.webp')],
  { stdio: 'ignore' },
)
rmSync(work, { recursive: true, force: true })
