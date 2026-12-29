import { skills } from './skills.mjs'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { districts, skyline } from './company/town.mjs'
import { esc } from './esc.mjs'
import { businessCount, street } from './business.mjs'
import * as claude from './connect.mjs'
import { jobShelf, roleCount, rolesNamed, showcase } from './roles.mjs'
import { stairs } from './stairs.mjs'
import { catalogue } from './tracks.mjs'

export const root = resolve(import.meta.dirname, '..')
const read = (...p) => readFileSync(join(root, ...p), 'utf8')
export const page = (name) => read('site', name)
const json = (...p) => JSON.parse(read(...p))
export { esc }

export function workspaces() {
  return readdirSync(root, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(root, d.name, 'workspace.json')))
    .map((d) => ({ slug: d.name, ...json(d.name, 'workspace.json') }))
    .sort((a, b) => (a.status === b.status ? a.title.localeCompare(b.title) : a.status === 'active' ? -1 : 1))
}

export const isTrack = (w) => existsSync(join(root, w.slug, 'content', 'track.json'))
const fallbackHero = `<section class="plain-hero" id="top"><div class="wrap"><h1>Break the wheel.</h1><p>Leap from job to job like a wolf, gather your pack, and build something of your own.</p><a class="btn" href="/interviews/">Open the interviews</a></div></section>`
const shown = {
  frontend: ['Ownership', 'React', 'Performance', 'System design / architecture', 'LLM product features', 'Testing', 'Accessibility', 'AI tools in daily work'],
  backend: ['Ownership', 'Reliability', 'Scalability', 'System design / architecture', 'Observability', 'Distributed systems', 'LLM product features', 'AI tools in daily work'],
}

const bars = (slug, hidden) => {
  const rows = json(slug, 'content', 'track.json').market.rows.filter((r) => shown[slug].includes(r.k))
  return `    <ul class="bars" data-bars="${slug}"${hidden ? ' hidden' : ''}>\n${rows.map((r) => `      <li><span>${esc(r.k)}</span><i style="--v:${r.pct / 100}"><b></b></i><strong>${r.pct}%</strong></li>`).join('\n')}\n    </ul>`
}

const simulations = (slug) => (existsSync(join(root, slug, 'content', 'simulations')) ? readdirSync(join(root, slug, 'content', 'simulations')).length : 0)

const pictures = join(root, 'site', 'images')
const artVersion = () => {
  const hash = createHash('sha1')
  for (const file of readdirSync(pictures).filter((n) => /^(climb|wolf)-/.test(n)).sort()) hash.update(readFileSync(join(pictures, file)))
  return hash.digest('hex').slice(0, 8)
}

export function landing(lang) {
  const hero = (file) => join(root, 'platform', 'hero', file)
  const own = existsSync(hero('hero.html'))
  return page('index.html')
    .replace('<!--JOBS-->', String(roleCount()))
    .replace('<!--JOB-LIST-->', () => showcase(lang).map((r) => `    <li><a href="/roles/${r.id}/">${esc(r.title)}</a></li>`).join('\n'))
    .replace('<!--SHOPS-->', () => street())
    .replace('<!--SHOP-COUNT-->', String(businessCount()))
    .replace('<!--SKYLINE-->', () => skyline())
    .replace('<!--ROOMS-->', String(districts.flatMap((d) => d.rooms).length))
    .replace('<!--HERO-CSS-->', () => (own ? `<style>${readFileSync(hero('hero.css'), 'utf8')}</style>` : ''))
    .replace('<!--HERO-JS-->', () => (own ? `<script type="module">${readFileSync(hero('hero.js'), 'utf8')}</script>` : ''))
    .replace('<!--HERO-->', () => (own ? readFileSync(hero('hero.html'), 'utf8').replace('<!--ART-->', artVersion()) : fallbackHero))
}

export const mission = () => page('mission.html')

export function how(lang) {
  const markets = Object.keys(shown).map((slug) => ({ slug, ...json(slug, 'content', 'track.json').market }))
  const collected = new Date(markets[0].collected).toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  return page('how.html')
    .replace('<!--STAIRS-->', stairs)
    .replace('<!--ADS-->', markets.reduce((n, m) => n + m.ads, 0))
    .replace('<!--MARKET-->', () => `${markets.map((m, i) => bars(m.slug, i > 0)).join('\n')}\n    <p class="note">${markets.map((m) => `${m.ads} ${m.slug} posts from ${m.companies} companies`).join(', ')}</p>\n    <p class="note"><span>Collected on</span> ${collected}. <span>A mention is not always a requirement.</span></p>`)
}

export function hub(list, community, lang) {
  const cards = [...list].sort((a, b) => Object.keys(catalogue).indexOf(a.slug) - Object.keys(catalogue).indexOf(b.slug)).map((w) => {
    const ready = existsSync(join(root, w.slug, w.app, 'index.html'))
    const c = catalogue[w.slug]
    const title = c?.title ?? w.title
    const jobs = rolesNamed(c?.jobs ?? [], lang)
    const q = esc(`${title} ${w.title} ${w.role} ${w.summary} ${jobs.map((j) => j.title).join(' ')}`)
    const name = ready ? `<a href="/${esc(w.slug)}/">${esc(title)}</a>` : esc(title)
    const size = isTrack(w) ? `<small>${json(w.slug, 'content', 'track.json').modules.length} modules, ${simulations(w.slug)} simulations</small>` : ''
    return `<li class="card${ready ? '' : ' off'}" data-q="${q}" data-id="${esc(w.slug)}"><h3>${name}</h3><p>${ready ? esc(c?.line ?? w.role) : 'Not built yet. Check the service log.'}</p>${size}</li>`
  }).join('\n')
  const say = lang === 'tr' ? 'tr' : 'en'
  const shelves = jobShelf(lang)
  return read('hub.html')
    .replace('<!--STAIRS-->', stairs)
    .replace('<!--TOTAL-->', String(list.length + roleCount()))
    .replace('<!--FILTERS-->', () => shelves.map((s) => `<button aria-pressed="false" data-k="${s.id}">${esc(s.name)}</button>`).join(''))
    .replace('<!--CARDS-->', () => cards)
    .replace('<!--JOBS-->', () => shelves.map((s) => s.html).join('\n'))
    .replace('<!--COMMUNITY-->', () => community)
    .replace('<!--APP-->', () => (claude.local ? '' : `<h3>In the Claude app</h3><p>Open Customize, then Connectors, add a custom connector and paste this address. It needs no account.</p><div class="paste"><button data-copy data-done="Copied" data-fail="Select the text to copy">Copy the address</button><pre tabindex="0"><code>${esc(claude.url)}</code></pre></div><h3>In Claude Code</h3>`))
    .replace('<!--LOCAL-->', claude.local ? 'data-local' : '')
    .replace('<!--SETUP-->', () => esc(claude.setup[say]))
    .replace('<!--FIRST-->', () => esc(claude.first[say]))
}

const cards = {
  'practise-interview': ['Practise an interview', 'It plays the recruiter, the manager or the expert. One question at a time, with honest feedback.'],
  'enter-field': ['Enter a new field', 'It finds what you already carry over, teaches the words, and builds one small thing with you that you can show.'],
  'find-business': ['Find a business that fits', 'It asks about your work, your people and your time. Then it names one to try and one to leave alone.'],
  'first-customer': ['Find the first customer', 'One week, one offer, ten people by name. It plays the difficult customer before the real talk.'],
  'my-own-claude': ['Shape Claude to your purpose', 'It writes your standing instructions and turns the task you repeat into a skill of your own.'],
  'write-interview': ['Write an interview for others', 'It gets what you know from doing the job, finds the sources and writes the guide.'],
}
export const ai = (lang) => page('ai.html')
  .replace('<!--SKILLS-->', () => skills().map((s) => `<li data-in><h3>${esc(cards[s.id][0])}</h3><p>${esc(cards[s.id][1])}</p><a href="/skills/${s.id}.zip" download>Download the skill</a></li>`).join('\n'))
  .replace('<!--SHAPE-->', () => esc(claude.shape[lang === 'tr' ? 'tr' : 'en']))
