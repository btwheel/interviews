// What a business guide must have. guides/check.mjs runs these rules; BUSINESS.md explains them.
import { all as roles } from '../roles/list.mjs'

export { all } from './list.mjs'
export const fixed = /\.(id|url|evidence|jobs\.\d+)$/

export function check(guide, { fail, words, chars, list, prompt, source }) {
  chars('title', guide.title, 40)
  chars('line', guide.line, 110)
  words('sell', guide.sell, 40, 80)
  words('now', guide.now, 40, 90)
  list('fit.good', guide.fit?.good, 3, 3, (at, x) => words(at, x, 4, 30))
  list('fit.bad', guide.fit?.bad, 2, 3, (at, x) => words(at, x, 4, 30))

  list('test.do', guide.test?.do, 4, 5, (at, x) => words(at, x, 8, 60))
  words('test.pass', guide.test?.pass, 8, 45)
  words('test.stop', guide.test?.stop, 8, 45)
  list('steps', guide.steps, 6, 6, (at, x) => {
    words(`${at}.title`, x.title, 1, 8)
    words(`${at}.do`, x.do, 10, 55)
    words(`${at}.ai`, x.ai, 6, 40)
    words(`${at}.you`, x.you, 5, 40)
  })

  list('trust', guide.trust, 3, 3, (at, x) => {
    words(`${at}.title`, x.title, 1, 8)
    words(`${at}.how`, x.how, 10, 55)
  })
  words('money.how', guide.money?.how, 20, 90)
  words('money.first', guide.money?.first, 10, 60)
  list('numbers', guide.numbers, 3, 4, (at, x) => {
    words(`${at}.name`, x.name, 1, 7)
    words(`${at}.how`, x.how, 4, 30)
    words(`${at}.trap`, x.trap, 7, 35)
  })
  list('risks', guide.risks, 3, 4, (at, x) => {
    words(`${at}.title`, x.title, 1, 9)
    words(`${at}.how`, x.how, 10, 50)
  })

  words('ai.helps', guide.ai?.helps, 15, 60)
  words('ai.breaks', guide.ai?.breaks, 15, 60)
  words('ai.prompt', guide.ai?.prompt, 80, 220)
  prompt('ai.prompt', guide.ai?.prompt)
  list('ai.check', guide.ai?.check, 3, 4, (at, x) => words(at, x, 7, 32))

  list('words', guide.words, 8, 8, (at, x) => {
    words(`${at}.term`, x.term, 1, 6)
    words(`${at}.meaning`, x.meaning, 6, 32)
  })
  words('law', guide.law, 30, 80)
  list('jobs', guide.jobs, 2, 5, (at, x) => {
    if (!roles.includes(x)) fail(at, `"${x}" is not in guides/roles/list.mjs`)
  })
  list('sources', guide.sources, 3, 5, (at, x) => {
    words(`${at}.title`, x.title, 1, 20)
    words(`${at}.why`, x.why, 7, 30)
    source(at, x)
  })
}
