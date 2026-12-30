import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { builtCourses, hasTrack, readTrack } from '../../../lib/courses.mjs'
import { hasRole, readGuide } from '../../../lib/guides.mjs'
import { esc } from '../html.mjs'

const summaryOf = (course, id) => {
  const file = join(course.dir, 'content', 'modules', `${id}.json`)
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).summary : undefined
}
const fromTrack = (course) => {
  const { phases, modules } = readTrack(course.slug)
  return phases.map(({ n, title, note }) => ({
    title,
    note,
    items: modules.filter((m) => m.phase === n).map((m) => ({ title: m.title, summary: summaryOf(course, m.id) })),
  }))
}
// A course with an app of its own lists its lessons in outline.mjs.
const partsOf = async (course) => {
  if (hasTrack(course.slug)) return fromTrack(course)
  const file = join(course.dir, 'outline.mjs')
  return existsSync(file) ? (await import(file)).default : []
}
const parts = Object.fromEntries(
  await Promise.all(builtCourses().map(async (course) => [course.slug, await partsOf(course)])),
)

const paragraph = (text) => (text ? `<p>${esc(text)}</p>` : '')
const section = ({ title, note, items }) =>
  `<section><h2>${esc(title)}</h2>${paragraph(note)}<ul>${items.map((item) => `<li><h3>${esc(item.title)}</h3>${paragraph(item.summary)}</li>`).join('')}</ul></section>`

// A course is an app that draws itself in the browser. This puts its contents list in the page as plain HTML,
// for search engines and for readers without JavaScript. The app replaces it when it starts.
export function withOutline(html, course) {
  const intro = hasTrack(course.slug) ? readTrack(course.slug).intro : undefined
  const jobs = course.jobs
    .filter(hasRole)
    .map((id) => `<li><a href="/roles/${id}/">${esc(readGuide('roles', id).title)}</a></li>`)
  const main = [
    `<main><h1>${esc(course.pageTitle)}</h1>`,
    paragraph(course.summary),
    paragraph(intro),
    ...(parts[course.slug] ?? []).map(section),
    jobs.length ? `<section><h2>Jobs this course helps with</h2><ul>${jobs.join('')}</ul></section>` : '',
    '<p><a href="/interviews/">All interviews</a></p></main>',
  ].join('')
  return html.replace('<div id="root"></div>', () => `<div id="root">${main}</div>`)
}
