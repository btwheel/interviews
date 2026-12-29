import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { esc } from './esc.mjs'
import { page } from './render.mjs'
import { roomRoles, trackLinks } from './roles.mjs'
import { building, districts } from './company/town.mjs'
import { tracksFor } from './tracks.mjs'

const load = (id) => { const f = join(import.meta.dirname, 'company', `${id}.json`); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null }
const ul = (items, tag = 'ul') => `<${tag}>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</${tag}>`

export function companyMap(lang) {
  const rooms = new Map(districts.flatMap((d) => d.rooms).map((id) => [id, load(id)]).filter(([, r]) => r))
  const name = (id) => esc(rooms.get(id)?.[lang].name ?? id)
  const town = districts.map((d) => ({ ...d, rooms: d.rooms.filter((id) => rooms.has(id)) })).map((d) => `<section class="plot" data-d="${d.id}"><h2>${esc(d[lang])}</h2><ul>${d.rooms.map((id) => `<li><a href="#${id}" data-room="${id}" data-links="${rooms.get(id).links.map((l) => l.to).join(' ')}">${building(id)}<span>${name(id)}</span></a></li>`).join('')}</ul></section>`).join('\n')

  const articles = districts.flatMap((d) => d.rooms.filter((id) => rooms.has(id)).map((id) => {
    const r = rooms.get(id), t = r[lang]
    const jobs = roomRoles(id, lang), deep = tracksFor(jobs.map((j) => j.id))
    return `<article class="room" id="${id}" data-d="${d.id}" tabindex="-1" aria-labelledby="${id}-name">
  <header><p class="room-name" id="${id}-name">${esc(t.name)}</p><h2>${esc(t.question)}</h2><p>${esc(t.blind)}</p></header>
  <h3>Know this yourself</h3>${ul(t.own)}
  <h3>The words that open the door</h3><dl>${t.words.map((w) => `<div><dt>${esc(w.term)}</dt><dd>${esc(w.meaning)}</dd></div>`).join('')}</dl>
  <h3>Talk to someone who does this job</h3><div class="talk">${t.talk.map((q) => `<div><p>${esc(q.ask)}</p><p><b>A good answer has:</b> <span>${esc(q.listen)}</span></p></div>`).join('')}</div>
  <h3>Do it alone, this week</h3>${ul(t.start, 'ol')}
  <h3>Ask AI like an insider</h3><div class="prompt"><button data-copy data-done="Copied" data-fail="Select the text to copy">Copy the prompt</button><pre tabindex="0"><code>${esc(t.prompt)}</code></pre></div>
  <h4>Then check the answer</h4>${ul(t.check)}
  <p class="call"><b>Get a professional:</b> <span>${esc(t.call)}</span></p>
  ${jobs.length ? `<h3>Interview for a job here</h3><ul class="with">${jobs.map((j) => `<li><a href="/roles/${j.id}/">${esc(j.title)}</a></li>`).join('')}</ul>` : ''}
  ${deep.length ? `<h3>Prepare in depth</h3>${trackLinks(deep)}` : ''}
  <h3>Works with</h3><ul class="with">${r.links.filter((l) => rooms.has(l.to)).map((l) => `<li><a href="#${l.to}">${name(l.to)}</a> ${esc(l[lang])}</li>`).join('')}</ul>
  <h3>Sources</h3><ul>${r.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a></li>`).join('')}</ul>
  <div class="room-end"><button class="btn" data-light aria-pressed="false" data-off="I can talk about this" data-on="This room is lit">I can talk about this</button><a href="#map">Back to the map</a></div>
</article>`
  })).join('\n')
  return page('company.html').replaceAll('<!--COUNT-->', String(rooms.size)).replace('<!--TOWN-->', () => town).replace('<!--ROOMS-->', () => articles)
    .replace('<!--OPTIONS-->', () => [...rooms.keys()].map((id) => `<option value="${id}">${name(id)}</option>`).join(''))
}
