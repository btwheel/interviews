// What a job guide must have. guides/check.mjs runs these rules; ROLES.md explains them.
import { all as businesses } from '../business/list.mjs'

export { all } from './list.mjs'
export const fixed = /\.(id|url|evidence|level|business\.\d+)$/

const levels = { junior: [2, 3], mid: [3, 4], senior: [2, 3] }

export function check(guide, { fail, words, list, prompt, source }) {
  words('title', guide.title, 1, 5)
  words('line', guide.line, 8, 22)
  words('real', guide.real, 30, 60)
  list('also', guide.also, 1, 4, (at, x) => words(at, x, 1, 6))
  for (const level of Object.keys(levels)) words(`levels.${level}`, guide.levels?.[level], 18, 50)

  list('rounds', guide.rounds, 4, 5, (at, x) => {
    words(`${at}.name`, x.name, 1, 7)
    words(`${at}.tests`, x.tests, 8, 35)
    words(`${at}.prepare`, x.prepare, 8, 40)
  })
  list('questions', guide.questions, 9, 9, (at, x) => {
    words(`${at}.q`, x.q, 6, 45)
    words(`${at}.listening`, x.listening, 8, 35)
    words(`${at}.answer`, x.answer, 90, 170)
    words(`${at}.redflag`, x.redflag, 6, 32)
    list(`${at}.followups`, x.followups, 2, 2, (key, y) => words(key, y, 4, 30))
  })
  for (const [level, [min, max]] of Object.entries(levels)) {
    const n = (guide.questions ?? []).filter((q) => q.level === level).length
    if (n < min || n > max) fail('questions', `${n} ${level}, needs ${min} to ${max}`)
  }

  const { title, brief, ask, model, trap, minutes, table, points } = guide.case ?? {}
  words('case.title', title, 2, 10)
  words('case.brief', brief, 35, 90)
  words('case.ask', ask, 8, 45)
  words('case.model', model, 120, 230)
  words('case.trap', trap, 12, 50)
  if (!(minutes >= 15 && minutes <= 60)) fail('case.minutes', '15 to 60')
  list('case.table.head', table?.head, 2, 6, (at, x) => words(at, x, 1, 7))
  list('case.table.rows', table?.rows, 3, 8, (at, row) => {
    if (row.length !== table.head.length) fail(at, `${row.length} cells for ${table.head.length} columns`)
    if (row.some((cell) => typeof cell !== 'string')) fail(at, 'cells must be strings')
  })
  list('case.points', points, 5, 6, (at, x) => words(at, x, 6, 32))

  list('numbers', guide.numbers, 4, 5, (at, x) => {
    words(`${at}.name`, x.name, 1, 7)
    words(`${at}.how`, x.how, 4, 30)
    words(`${at}.trap`, x.trap, 8, 35)
  })
  list('words', guide.words, 10, 10, (at, x) => {
    words(`${at}.term`, x.term, 1, 6)
    words(`${at}.meaning`, x.meaning, 7, 32)
  })
  list('proof', guide.proof, 3, 3, (at, x) => words(at, x, 12, 45))

  words('ai.helps', guide.ai?.helps, 18, 55)
  words('ai.breaks', guide.ai?.breaks, 18, 55)
  words('ai.prompt', guide.ai?.prompt, 90, 220)
  prompt('ai.prompt', guide.ai?.prompt)
  list('ai.check', guide.ai?.check, 3, 3, (at, x) => words(at, x, 8, 32))

  list('ask', guide.ask, 3, 3, (at, x) => {
    words(`${at}.q`, x.q, 6, 32)
    words(`${at}.why`, x.why, 8, 35)
  })
  list('plan', guide.plan, 5, 5, (at, x) => words(at, x, 12, 45))

  words('own.line', guide.own?.line, 8, 25)
  words('own.gap', guide.own?.gap, 10, 35)
  words('own.first', guide.own?.first, 8, 30)
  list('own.take', guide.own?.take, 3, 3, (at, x) => {
    words(`${at}.skill`, x.skill, 1, 6)
    words(`${at}.use`, x.use, 8, 30)
  })
  list('own.business', guide.own?.business, 1, 3, (at, x) => {
    if (!businesses.includes(x)) fail(at, `"${x}" is not in guides/business/list.mjs`)
  })

  list('sources', guide.sources, 3, 4, (at, x) => {
    words(`${at}.title`, x.title, 1, 20)
    words(`${at}.why`, x.why, 7, 30)
    source(at, x)
  })
}
