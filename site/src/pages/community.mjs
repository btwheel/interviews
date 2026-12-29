import { esc, list as ul } from '../html.mjs'
import { template } from '../template.mjs'

const api = `http://127.0.0.1:${process.env.PLATFORM_PORT ?? 4330}/api/courses`
const get = async (path = '') => {
  const res = await fetch(api + path, { signal: AbortSignal.timeout(1500) })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`platform answered ${res.status}`)
  return res.json()
}

// The text comes from strangers: everything is escaped first, and only http(s) links are allowed.
const inline = (s) =>
  esc(s)
    .split(/(`[^`]+`)/)
    .map((part) =>
      /^`.+`$/.test(part)
        ? `<code>${part.slice(1, -1)}</code>`
        : part
            .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" rel="nofollow ugc noopener">$1</a>')
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'),
    )
    .join('')

export function markdown(source) {
  return source
    .replace(/\r/g, '')
    .split(/(^```[^\n]*\n[\s\S]*?^```[ \t]*$)/m)
    .map((part) => {
      const fence = /^```[^\n]*\n([\s\S]*?)^```[ \t]*$/m.exec(part)
      if (fence) return `<pre tabindex="0"><code>${esc(fence[1])}</code></pre>`
      return part
        .split(/\n(?=#{1,6} )|\n{2,}/)
        .flatMap((block) =>
          /^#{1,6} /.test(block) ? [block.split('\n')[0], block.split('\n').slice(1).join('\n')] : [block],
        )
        .map((block) => {
          const b = block.trim()
          if (!b) return ''
          const head = /^(#{1,6}) (.+)$/.exec(b)
          if (head) return head[1].length < 3 ? `<h3>${inline(head[2])}</h3>` : `<h4>${inline(head[2])}</h4>`
          const lines = b.split('\n')
          const cells = (l) =>
            l
              .replace(/^\||\|$/g, '')
              .split('|')
              .map((c) => inline(c.trim()))
          if (lines.length > 2 && /^\|?[\s:|-]+\|[\s:|-]*$/.test(lines[1]))
            return `<div class="scroll"><table><tr>${cells(lines[0])
              .map((c) => `<th>${c}</th>`)
              .join('')}</tr>${lines
              .slice(2)
              .map(
                (l) =>
                  `<tr>${cells(l)
                    .map((c) => `<td>${c}</td>`)
                    .join('')}</tr>`,
              )
              .join('')}</table></div>`
          const list = /^\s*(?:[-*]|(\d+)\.) /.exec(b)
          if (list)
            return `<${list[1] ? 'ol' : 'ul'}>${b
              .split(/\n(?=\s*(?:[-*]|\d+\.) )/)
              .map((l) => `<li>${inline(l.replace(/^\s*(?:[-*]|\d+\.) /, ''))}</li>`)
              .join('')}</${list[1] ? 'ol' : 'ul'}>`
          return `<p>${inline(b)}</p>`
        })
        .join('\n')
    })
    .join('')
}

const rows = (head, body) =>
  `<div class="scroll"><table><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${body.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`
const sources = (claims) =>
  `<h3>Sources</h3><ul>${claims.map((c) => `<li>${esc(c.text)} <a href="${esc(c.url)}" rel="nofollow ugc noopener">${esc(new URL(c.url).hostname)}</a></li>`).join('')}</ul>`
const stale = (list) =>
  list?.length
    ? `<p class="stale">Some evidence is no longer on its source page. Check it before you rely on it.</p>`
    : ''
const part = (id, title, body) =>
  `<details class="part" id="${esc(id)}"><summary>${esc(title)}</summary><div>${body}</div></details>`

const guide = (g) =>
  [
    part(
      'mindset',
      'How to think',
      g.mindset
        .map(
          (m) => `<h3>${esc(m.idea)}</h3><p>${esc(m.why)}</p><p><strong>Instead of:</strong> ${esc(m.instead_of)}</p>`,
        )
        .join(''),
    ),
    g.carries_over.length
      ? part(
          'carries-over',
          'What you already know',
          rows(
            ['You know', 'Here', 'Watch out'],
            g.carries_over.map((c) => [c.you_know, c.here, c.trap]),
          ),
        )
      : '',
    part(
      'enough',
      'How much is enough',
      `<h3>Know without help</h3>${ul(g.enough.own)}<h3>Look up</h3>${ul(g.enough.look_up)}<h3>Leave for later</h3>${ul(g.enough.leave)}`,
    ),
    part(
      'systems',
      'How systems are built',
      g.systems
        .map(
          (s) =>
            `<h3>${esc(s.system)}</h3><ol>${s.parts.map((p) => `<li>${esc(p)}</li>`).join('')}</ol><p><strong>First version:</strong> ${esc(s.first_version)}</p><p><strong>Add more when:</strong> ${esc(s.add_when)}</p><p><strong>Fails when:</strong> ${esc(s.fails)}</p>`,
        )
        .join(''),
    ),
    part(
      'methods',
      'Methods',
      rows(
        ['Method', 'Use it for', 'Wrong choice when'],
        g.methods.map((m) => [m.name, m.use, m.limit]),
      ),
    ),
    part(
      'keywords',
      'Words',
      g.keywords
        .map(
          (k) =>
            `<h3>${esc(k.term)}</h3><p>${esc(k.meaning)}</p><p><strong>Say:</strong> ${esc(k.say)}</p><p><strong>Ask AI:</strong> ${esc(k.ask)}</p>`,
        )
        .join(''),
    ),
    part(
      'prompts',
      'Prompts',
      g.prompts
        .map(
          (p) =>
            `<h3>${esc(p.when)}</h3><p>Give it:</p>${ul(p.give)}<pre tabindex="0"><code>${esc(p.prompt)}</code></pre><p>Check the answer:</p>${ul(p.check)}<p><strong>You decide:</strong> ${esc(p.yours)}</p>`,
        )
        .join(''),
    ),
    part(
      'roadmap',
      'Roadmap',
      g.roadmap
        .map(
          (r, i) =>
            `<h3>${i + 1}. ${esc(r.step)}</h3>${ul(r.learn)}<p><strong>Make:</strong> ${esc(r.make)}</p><p><strong>Done when:</strong> ${esc(r.done_when)}</p>`,
        )
        .join(''),
    ),
    part('sources', 'Sources', stale(g.outdated) + sources(g.claims)),
  ].join('\n')

const lesson = (m) =>
  part(
    m.id,
    m.title,
    `<p>${esc(m.summary)}</p>${stale(m.outdated)}${markdown(m.lesson)}
<h3>Words</h3>${rows(
      ['Term', 'Meaning', 'Say'],
      m.keywords.map((k) => [k.term, k.meaning, k.say]),
    )}
<h3>Interview questions</h3>${m.questions.map((q) => `<details><summary>${esc(q.q)}</summary>${markdown(q.answer)}</details>`).join('')}
<h3>Go deeper</h3><ul>${m.resources.map((r) => `<li><a href="${esc(r.url)}" rel="nofollow ugc noopener">${esc(r.title)}</a> ${esc(r.why)}</li>`).join('')}</ul>${sources(m.claims)}`,
  )

export async function communityList() {
  try {
    const list = await get()
    return list.length
      ? `<ul class="plain-list">${list.map((c) => `<li data-q="${esc(`${c.title} ${c.description}`)}" data-id="${esc(c.id)}"><a href="/community/${esc(c.id)}"><strong>${esc(c.title)}</strong><span>${esc(c.description)}</span><small><span>By</span> ${esc(c.author)}</small></a></li>`).join('')}</ul>`
      : '<p>Nobody has published an interview yet. Yours can be the first.</p>'
  } catch (e) {
    console.error('community courses:', e.message)
    return '<p>Community interviews are offline. Start the platform service to see them.</p>'
  }
}

export async function communityCourse(id) {
  const c = await get(`/${id}`)
  if (!c) return null
  return template('community.html')
    .replace('<!--TITLE-->', () => esc(c.title))
    .replace(
      '<!--BODY-->',
      () => `
    <h1>${esc(c.title)}</h1><p class="lead">${esc(c.description)}</p>
    <p class="by"><span>A community interview by</span> ${esc(c.author)}. Its quotes are checked against their sources, but nobody has reviewed the lessons.</p>
    ${c.guide ? `<h2>Enter the field</h2><p class="lead">${esc(c.guide.promise)}</p>${guide(c.guide)}` : ''}
    ${c.modules.length ? `<h2>Modules</h2>${c.modules.map(lesson).join('\n')}` : ''}`,
    )
}

// When the reader's own Claude last opened the MCP server on this machine. null means never.
export const connection = () =>
  fetch(new URL('/api/connection', api), { signal: AbortSignal.timeout(1500) })
    .then((r) => r.json())
    .catch(() => ({ connected: null, offline: true }))
