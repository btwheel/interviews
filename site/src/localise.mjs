import { SOURCE, languages, localPath, pageWords } from '../../lib/locales.mjs'
import { header, onward } from './nav.mjs'
import { seo } from './seo/head.mjs'

// Templates are written in English. locales/<lang>/pages.json maps each English string to its translation, with {n} in place of a number.
const ATTRS =
  /\b(aria-label|placeholder|alt|content|data-(?:say|labels|pause|play|light|dark|done|fail|off|on|left|all|of|wait|more|skip|end))="([^"]+)"/g
const PAGE_LINKS =
  /href="\/(company\/[^"]*|roles\/[^"]*|how\/|mission\/|ai\/|study\/|interviews\/[^"]*|community\/[^"]*|business\/[^"]*|contribute\/|privacy\/|terms\/|#[^"]*)?"/g
const NUMBER = /\d[\d.,]*(?<![.,])/g
// Whole elements that stay as they are, then comments, then single tags, then text.
const PARTS =
  /<a class="lang"[^>]*>[^<]*<\/a>|<b translate="no">[^<]*<\/b>|<(script|style|pre|code)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->|<[^>]+>|[^<]+/g
const UNTOUCHED = /^<(script|style|pre|code|!|a class="lang"|b translate="no")|^<meta (?!name="description")/

// Strings that were shown in English because a translation is missing, as "<lang>\t<string>". locales/check.mjs lists them.
export const missing = new Set()

function translate(words, lang, raw) {
  const text = raw.trim(),
    numbers = text.match(NUMBER) ?? []
  if (!/\p{L}{2}/u.test(text)) return raw
  const found = words[text] ?? words[text.replace(NUMBER, '{n}')]
  if (found === undefined) {
    missing.add(`${lang}\t${text}`)
    return raw
  }
  let i = 0
  return raw.replace(text, () => found.replace(/\{n\}/g, (n) => numbers[i++] ?? n))
}

function translatePage(page, lang) {
  const words = pageWords(lang)
  return page
    .replace(PARTS, (part) => {
      if (UNTOUCHED.test(part)) return part
      if (part[0] !== '<') return translate(words, lang, part)
      return part
        .replace(PAGE_LINKS, (link, rest = '') => `href="${localPath(`/${rest}`, lang)}"`)
        .replace(ATTRS, (attribute, name, value) => `${name}="${translate(words, lang, value)}"`)
    })
    .replace(`<html lang="${SOURCE}">`, `<html lang="${lang}">`)
}

// One other language is a link. More of them open as a list.
function switcher(route, lang) {
  const link = ({ code, name }) =>
    `<a class="lang" href="${localPath(route, code).replace(/"/g, '')}" lang="${code}" hreflang="${code}">${name}</a>`
  const others = languages.filter(({ code }) => code !== lang)
  if (others.length < 2) return others.map(link).join('')
  return `<details class="langs"><summary><b translate="no">${languages.find(({ code }) => code === lang).name}</b></summary><div>${others.map(link).join('')}</div></details>`
}

export function localise(html, lang, route) {
  const page = html
    .replace('<!--NAV-->', () => header(route))
    .replace('<!--ONWARD-->', () => (route.startsWith('/interviews/') ? '' : onward(route)))
    .replaceAll('<!--LANG-->', () => switcher(route, lang))
    .replace('</head>', '<script>try { localStorage.lang = document.documentElement.lang } catch {}</script>\n</head>')
  return seo(lang === SOURCE ? page : translatePage(page, lang), lang, route)
}
