import { courses, hasTrack, isBuilt, readTrack, simulationCount } from '../../../lib/courses.mjs'
import { roleIds, rolesNamed } from '../../../lib/guides.mjs'
import * as claude from '../claude.mjs'
import { stairs } from '../drawings/stairs.mjs'
import { esc } from '../html.mjs'
import { template } from '../template.mjs'
import { jobShelves } from './roles.mjs'

export function interviewsPage(community, lang) {
  const all = courses().sort((a, b) => a.order - b.order)
  const cards = all
    .map((w) => {
      const ready = isBuilt(w)
      const jobs = rolesNamed(w.jobs, lang)
      const q = esc(`${w.title} ${w.title} ${w.role} ${w.summary} ${jobs.map((j) => j.title).join(' ')}`)
      const name = ready ? `<a href="/${esc(w.slug)}/">${esc(w.title)}</a>` : esc(w.title)
      const size = hasTrack(w.slug)
        ? `<small>${readTrack(w.slug).modules.length} modules, ${simulationCount(w.slug)} simulations</small>`
        : ''
      return `<li class="card${ready ? '' : ' off'}" data-q="${q}" data-id="${esc(w.slug)}"><h3>${name}</h3><p>${ready ? esc(w.line) : 'Not built yet. Check the service log.'}</p>${size}</li>`
    })
    .join('\n')
  const shelves = jobShelves(lang)
  return template('interviews.html')
    .replace('<!--STAIRS-->', stairs)
    .replace('<!--TOTAL-->', String(all.length + roleIds().length))
    .replace('<!--FILTERS-->', () =>
      shelves.map((s) => `<button aria-pressed="false" data-k="${s.id}">${esc(s.name)}</button>`).join(''),
    )
    .replace('<!--CARDS-->', () => cards)
    .replace('<!--JOBS-->', () => shelves.map((s) => s.html).join('\n'))
    .replace('<!--COMMUNITY-->', () => community)
    .replace('<!--APP-->', () =>
      claude.local
        ? ''
        : `<h3>In the Claude app</h3><p>Open Customize, then Connectors, and search for Break the Wheel. If it is not in the list yet, add a custom connector and paste the address below. It needs no account.</p><div class="paste"><button data-copy data-done="Copied" data-fail="Select the text to copy">Copy the address</button><pre tabindex="0"><code>${esc(claude.url)}</code></pre></div><h3>In ChatGPT</h3><p>Open Plugins, choose Add, then Add custom MCP server. Paste the same address and set the authentication to No authentication.</p><h3>In Claude Code</h3>`,
    )
    .replace('<!--LOCAL-->', claude.local ? 'data-local' : '')
    .replace('<!--SETUP-->', () => esc(claude.connectPrompt(lang)))
    .replace('<!--FIRST-->', () => esc(claude.firstMessage(lang)))
}
