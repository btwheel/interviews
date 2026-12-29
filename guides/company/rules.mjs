// What a department of the company map must have. guides/check.mjs runs these rules.
import { districts } from './list.mjs'

export const all = districts.flatMap((district) => district.rooms)
export const fixed = /\.(id|url|evidence|to)$/

export function check(guide, { fail, chars, list, prompt, source }) {
  chars('name', guide.name, 26)
  chars('question', guide.question, 100)
  chars('blind', guide.blind, 260)
  chars('call', guide.call, 200)
  chars('prompt', guide.prompt, 1400)
  if ((guide.prompt ?? '').length < 400) fail('prompt', 'at least 400 characters')
  prompt('prompt', guide.prompt)
  list('own', guide.own, 4, 4, (at, x) => chars(at, x, 170))
  list('start', guide.start, 3, 3, (at, x) => chars(at, x, 200))
  list('check', guide.check, 3, 3, (at, x) => chars(at, x, 170))
  list('words', guide.words, 8, 10, (at, x) => {
    chars(`${at}.term`, x.term, 60)
    chars(`${at}.meaning`, x.meaning, 180)
  })
  list('talk', guide.talk, 3, 3, (at, x) => {
    chars(`${at}.ask`, x.ask, 140)
    chars(`${at}.listen`, x.listen, 180)
  })
  list('links', guide.links, 3, 4, (at, x) => {
    if (!all.includes(x.to) || x.to === guide.id) fail(at, `unknown department ${x.to}`)
    chars(`${at}.why`, x.why, 140)
  })
  list('sources', guide.sources, 1, 3, (at, x) => {
    chars(`${at}.title`, x.title, 120)
    source(at, x)
  })
}
