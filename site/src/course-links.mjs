import { courses } from '../../lib/courses.mjs'
import { esc } from './html.mjs'
import { find } from './nav.mjs'

const inOrder = () => courses().sort((a, b) => a.order - b.order)
export const coursesFor = (jobs) => inOrder().filter((course) => course.jobs.some((id) => jobs.includes(id)))
// A course without a job list helps in every job.
export const coursesForEveryJob = () => inOrder().filter((course) => !course.jobs.length)

// Site pages lead to the interview list. Only the app itself opens an interview.
export const courseLinks = (items, app) =>
  `<ul class="tracks">${items.map((t) => `<li><a href="${app ? `/${t.slug}/` : find(t.title)}"><b>${esc(t.title)}</b><span>${esc(t.line)}</span></a></li>`).join('')}</ul>`
