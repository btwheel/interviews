import { readTrack } from '../../../lib/courses.mjs'
import { stairs } from '../drawings/stairs.mjs'
import { esc } from '../html.mjs'
import { template } from '../template.mjs'

// The rows of the job market study that the page shows, per course.
const shown = {
  frontend: [
    'Ownership',
    'React',
    'Performance',
    'System design / architecture',
    'LLM product features',
    'Testing',
    'Accessibility',
    'AI tools in daily work',
  ],
  backend: [
    'Ownership',
    'Reliability',
    'Scalability',
    'System design / architecture',
    'Observability',
    'Distributed systems',
    'LLM product features',
    'AI tools in daily work',
  ],
}

const bars = (slug, hidden) => {
  const rows = readTrack(slug).market.rows.filter((r) => shown[slug].includes(r.k))
  return `    <ul class="bars" data-bars="${slug}"${hidden ? ' hidden' : ''}>\n${rows.map((r) => `      <li><span>${esc(r.k)}</span><i style="--v:${r.pct / 100}"><b></b></i><strong>${r.pct}%</strong></li>`).join('\n')}\n    </ul>`
}

export function how(lang) {
  const markets = Object.keys(shown).map((slug) => ({ slug, ...readTrack(slug).market }))
  const collected = new Date(markets[0].collected).toLocaleDateString(lang, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  return template('how.html')
    .replace('<!--STAIRS-->', stairs)
    .replace(
      '<!--ADS-->',
      markets.reduce((n, m) => n + m.ads, 0),
    )
    .replace(
      '<!--MARKET-->',
      () =>
        `${markets.map((m, i) => bars(m.slug, i > 0)).join('\n')}\n    <p class="note">${markets.map((m) => `${m.ads} ${m.slug} posts from ${m.companies} companies`).join(', ')}</p>\n    <p class="note"><span>Collected on</span> <b translate="no">${collected}</b>. <span>A mention is not always a requirement.</span></p>`,
    )
}
