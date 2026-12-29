import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { esc } from './esc.mjs'
import { find } from './nav.mjs'
import { page } from './render.mjs'
import { building, districts } from './company/town.mjs'
import { all as businesses } from './business/list.mjs'
import { all, roles } from './roles/list.mjs'
import { forEveryJob, tracksFor } from './tracks.mjs'

const dir = join(import.meta.dirname, 'roles')
const json = (...p) => JSON.parse(readFileSync(join(...p), 'utf8'))
const files = (id, lang) => [...(lang === 'tr' ? [join(dir, 'tr', `${id}.json`)] : []), join(dir, `${id}.json`)]
const load = (id, lang) => { const f = files(id, lang).find(existsSync); return f && json(f) }
export const hasRole = (id) => all.includes(id) && existsSync(join(dir, `${id}.json`))
export const roomRoles = (room, lang) => rolesNamed(roles[room] ?? [], lang)
// Site pages lead to the interview list. Only the app itself opens an interview.
export const trackLinks = (tracks, app) => `<ul class="tracks">${tracks.map((t) => `<li><a href="${app ? `/${t.slug}/` : find(t.title)}"><b>${esc(t.title)}</b><span>${esc(t.line)}</span></a></li>`).join('')}</ul>`
const front = ['growth-manager', 'devops-engineer', 'product-designer', 'seo-specialist', 'product-manager', 'data-analyst', 'account-executive', 'security-engineer', 'brand-manager', 'recruiter', 'financial-analyst', 'chief-of-staff']
export const rolesNamed = (ids, lang) => ids.filter(hasRole).map((id) => ({ id, title: load(id, lang).title }))
export const showcase = (lang) => rolesNamed(front, lang)
export const roleCount = () => all.filter(hasRole).length

const roomName = (room, lang) => json(import.meta.dirname, 'company', `${room}.json`)[lang].name
const ul = (items, tag = 'ul') => `<${tag}>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</${tag}>`
const levels = [['junior', 'Junior'], ['mid', 'Mid-level'], ['senior', 'Senior']]
const sections = [['job', 'The job'], ['rounds', 'The rounds'], ['questions', 'Questions'], ['case', 'The case'], ['numbers', 'Numbers'], ['words', 'Words'], ['proof', 'Proof'], ['ai', 'Work with AI'], ['ask', 'Your questions'], ['plan', 'Five days'], ['own', 'Your own business']]
const practice = ['questions', 'case', 'plan']
const levelName = Object.fromEntries(levels)

export function rolesIndex(lang) {
  const town = districts.map((d) => ({ d, rooms: d.rooms.map((room) => ({ room, list: (roles[room] ?? []).filter(hasRole).map((id) => load(id, lang)) })).filter((r) => r.list.length) })).filter((x) => x.rooms.length)
  const street = town.map(({ d, rooms }) => `<section class="block" data-d="${d.id}" aria-labelledby="d-${d.id}">
  <h2 id="d-${d.id}">${esc(d[lang])}</h2>
  ${rooms.map(({ room, list }) => `<div class="floor${list.length === 1 ? ' one' : ''}">
    <a class="floor-house" href="/company/#${room}" data-house="${list.map((r) => r.id).join(' ')}">${building(room)}<span>${esc(roomName(room, lang))}</span></a>
    <ul>${list.map((r) => `<li data-q="${esc([r.title, ...r.also, roomName(room, lang), r.id.replaceAll('-', ' ')].join(' '))}"><a href="/roles/${r.id}/" data-role="${r.id}"><b>${esc(r.title)}</b><span>${esc(r.line)}</span></a></li>`).join('')}</ul>
  </div>`).join('\n')}
</section>`).join('\n')
  return page('roles.html').replaceAll('<!--COUNT-->', String(roleCount())).replace('<!--STREET-->', () => street)
}

export const jobShelf = (lang) => districts.map((d) => ({ id: d.id, name: d[lang], jobs: d.rooms.flatMap((room) => (roles[room] ?? []).filter(hasRole).map((id) => ({ room, ...load(id, lang), id }))) })).filter((d) => d.jobs.length).map((d) => ({ id: d.id, name: d.name, html: `<section class="shelf-row" data-shelf="${d.id}"><h2>${esc(d.name)}</h2><ul class="jobs">${d.jobs.map((j) => `<li data-q="${esc([j.title, ...j.also, j.line, roomName(j.room, lang), j.id.replaceAll('-', ' ')].join(' '))}" data-id="${j.id}" data-all="${j.questions.length}"><a href="/interviews/${j.id}/"><b>${esc(j.title)}</b><span>${esc(j.line)}</span><small data-left="{lit} of {all} questions ready" hidden></small></a></li>`).join('')}</ul></section>` }))

const businessTitle = (id, lang) => json(import.meta.dirname, 'business', ...(lang === 'tr' && existsSync(join(import.meta.dirname, 'business', 'tr', `${id}.json`)) ? ['tr'] : []), `${id}.json`).title

const ownRoom = (o, lang) => `  <section id="own"><h2>Take it with you</h2><p class="real">${esc(o.line)}</p>
    <dl class="take">${o.take.map((x) => `<div><dt>${esc(x.skill)}</dt><dd>${esc(x.use)}</dd></div>`).join('')}</dl>
    <div class="own-two"><div><h3>What this job does not teach</h3><p>${esc(o.gap)}</p></div><div><h3>Do this week</h3><p>${esc(o.first)}</p></div></div>
    <h3>A business this leads to</h3><ul class="own-to">${o.business.filter((id) => businesses.includes(id)).map((id) => `<li><a href="/business/${id}/">${esc(businessTitle(id, lang))}</a></li>`).join('')}</ul></section>`

const question = (q, i) => `<details class="q" data-level="${q.level}" data-n="${i}">
  <summary><span>${esc(q.q)}</span><small>${levelName[q.level]}</small></summary>
  <div class="q-in">
    <h4>They listen for</h4><p>${esc(q.listening)}</p>
    <h4>A strong answer</h4><p class="said">${esc(q.answer)}</p>
    <h4>Then they ask</h4>${ul(q.followups)}
    <h4>What sounds weak</h4><p>${esc(q.redflag)}</p>
    <button class="btn" data-can aria-pressed="false" data-off="I can answer this" data-on="You can answer this">I can answer this</button>
  </div>
</details>`

// The site shows the guide to a job. The app shows the same job with its questions, the case and the plan.
export function rolePage(id, lang, app = false) {
  const home = app ? '/interviews/' : '/roles/', own = (html) => (app ? html : '')
  const r = load(id, lang), room = Object.keys(roles).find((k) => roles[k].includes(id)), d = districts.find((x) => x.rooms.includes(room)), c = r.case
  const near = roomRoles(room, lang).filter((x) => x.id !== id)
  const next = all.filter(hasRole)[(all.filter(hasRole).indexOf(id) + 1) % roleCount()]
  const head = c.table.head.map((x) => `<th scope="col">${esc(x)}</th>`).join('')
  const row = (cells) => cells.map((x, i) => (i ? `<td${x.length < 13 ? ' class="short"' : ''}>${esc(x)}</td>` : `<th scope="row">${esc(x)}</th>`)).join('')
  const rail = (label) => `<nav class="rail" aria-label="${label}"><ol>${sections.filter(([k]) => (app || !practice.includes(k)) && (k !== 'own' || r.own)).map(([k, n]) => `<li><a href="#${k}">${n}</a></li>`).join('')}</ol></nav>`
  const questions = `  <section id="questions"><h2>Say it before you read it</h2><p class="hint">Answer each question aloud first. Then open it and compare.</p>
    <div class="q-bar" hidden><div class="seg" role="group" aria-label="Level"><button aria-pressed="true" data-k="all">All</button>${levels.map(([k, n]) => `<button aria-pressed="false" data-k="${k}">${n}</button>`).join('')}</div>
    <button class="timer" data-timer="90" data-off="Start 90 seconds" data-done="Time is up. Compare.">Start 90 seconds</button></div>
    <div class="qs">${r.questions.map(question).join('\n')}</div></section>`
  const caseRoom = `<section class="case" id="case" data-role="${id}"><div class="case-in">
  <div class="case-say"><h2>${esc(c.title)}</h2><p>${esc(c.brief)}</p>
  <div class="sheet" tabindex="0" role="region" aria-label="Case data"><table><thead><tr>${head}</tr></thead><tbody>${c.table.rows.map((x) => `<tr>${row(x)}</tr>`).join('')}</tbody></table></div></div>
  <div class="case-do"><h3>Your task</h3><p class="task">${esc(c.ask)}</p>
  <label for="answer">Your answer</label><textarea id="answer" rows="9" placeholder="Write what you would say. It stays in this browser."></textarea>
  <div class="case-go" hidden><button class="timer" data-timer="${c.minutes * 60}" data-off="Start ${c.minutes} minutes" data-done="Time is up. Compare.">Start ${c.minutes} minutes</button></div>
  <details class="reveal"><summary>Compare with a strong answer</summary>
    <h3>Did you say this?</h3><p class="hint">Tick only what is really in your answer.</p>
    <ul class="points">${c.points.map((x) => `<li><label><input type="checkbox"><span>${esc(x)}</span></label></li>`).join('')}</ul>
    <p class="score" data-left="{lit} of {all} points" aria-live="polite" hidden></p>
    <h3>One strong answer</h3><p>${esc(c.model)}</p>
    <h3>Where good people slip</h3><p>${esc(c.trap)}</p>
  </details></div>
</div></section>`
  const plan = `  <section id="plan"><h2>Five days before the interview</h2>${ul(r.plan, 'ol').replace('<ol>', '<ol class="plan">')}</section>`
  const body = `<header class="door" data-d="${d.id}">
  <div class="door-in"><div><h1>${esc(r.title)}</h1><p class="lead">${esc(r.line)}</p>
  <div class="door-go">${app ? '<a class="btn glow" href="#questions">Start the interview</a><a href="#case">Go to the case</a>' : `<a class="btn glow" href="${find(r.title)}">Practise this interview</a>`}${r.own ? '<a href="#own">What you take with you</a>' : ''}</div>
  <p class="also"><span>Also called</span> ${r.also.map(esc).join(', ')}</p></div>
  <div class="door-house" data-lights>${building(room)}<p data-left="{lit} of {all} questions ready" data-of="${r.questions.length}" data-all="Every question is ready. Go and get the job.">${r.questions.length} questions</p></div></div>
</header>
<div class="desk" data-d="${d.id}" data-role="${id}">
${rail('On this page')}
<div class="talk-side">
  <section id="job"><h2>What they really want</h2><p class="real">${esc(r.real)}</p>
    <div class="levels">${levels.map(([k, n]) => `<div><h3>${n}</h3><p>${esc(r.levels[k])}</p></div>`).join('')}</div></section>
  <section id="rounds"><h2>The rounds</h2><ol class="rounds">${r.rounds.map((x) => `<li><h3>${esc(x.name)}</h3><p>${esc(x.tests)}</p><p><b>Prepare:</b> <span>${esc(x.prepare)}</span></p></li>`).join('')}</ol></section>
${own(questions)}
</div>
</div>
${own(caseRoom)}
<div class="desk" data-d="${d.id}">
${rail('On this page, continued')}
<div class="talk-side">
  <section id="numbers"><h2>Numbers you will be asked about</h2><div class="numbers">${r.numbers.map((x) => `<div><h3>${esc(x.name)}</h3><p>${esc(x.how)}</p><p><b>Where it lies:</b> <span>${esc(x.trap)}</span></p></div>`).join('')}</div></section>
  <section id="words"><h2>Words of the trade</h2><dl class="words">${r.words.map((w) => `<div><dt>${esc(w.term)}</dt><dd>${esc(w.meaning)}</dd></div>`).join('')}</dl></section>
  <section id="proof"><h2>Bring proof</h2>${ul(r.proof, 'ol')}</section>
  <section id="ai"><h2>Work with AI</h2><div class="ai-two"><div><h3>Where it helps</h3><p>${esc(r.ai.helps)}</p></div><div><h3>Where it fails</h3><p>${esc(r.ai.breaks)}</p></div></div>
    <div class="prompt"><button data-copy data-done="Copied" data-fail="Select the text to copy">Copy the prompt</button><pre tabindex="0"><code>${esc(r.ai.prompt)}</code></pre></div>
    <h3>Then check the answer</h3>${ul(r.ai.check)}</section>
  <section id="ask"><h2>Now you ask them</h2><div class="asks">${r.ask.map((x) => `<div><h3>${esc(x.q)}</h3><p>${esc(x.why)}</p></div>`).join('')}</div></section>
${own(plan)}
${r.own ? ownRoom(r.own, lang) : ''}
  <section id="sources"><h2>Sources</h2><ul class="src">${r.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a> <span>${esc(s.why)}</span></li>`).join('')}</ul></section>
  <section id="deeper"><h2>Prepare in depth</h2>${trackLinks([...tracksFor([id]), ...forEveryJob], app)}</section>
  <section class="near"><h2>Next door</h2><ul>${(near.length ? near : [{ id: next, title: load(next, lang).title }]).map((x) => `<li><a href="${home}${x.id}/">${esc(x.title)}</a></li>`).join('')}</ul>
    <p><a href="/company/#${room}">How this department works</a>${app ? '<a href="/interviews/">All interviews</a>' : '<a href="/roles/">All jobs</a>'}</p></section>
</div></div>`
  return page('role.html').replace('<!--SKIP-->', app ? '<a class="skip" href="#questions">Skip to the questions</a>' : '<a class="skip" href="#job">Skip to the guide</a>').replace('<!--CANONICAL-->', app ? `<link rel="canonical" href="/roles/${id}/">` : '').replace('<!--TITLE-->', () => esc(r.title)).replace('<!--LINE-->', () => esc(r.line)).replace('<!--BODY-->', () => body)
}
