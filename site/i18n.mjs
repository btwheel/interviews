import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { header, onward } from './nav.mjs'
import { seo } from './seo.mjs'

// English is written in the templates. tr.json maps each English string to Turkish, with {n} in place of a number.
const file = join(import.meta.dirname, 'tr.json')
const ATTRS = /\b(aria-label|placeholder|alt|content|data-(?:say|labels|pause|play|light|dark|done|fail|off|on|left|all|of|wait|more|skip|end))="([^"]+)"/g
const PAGES = /href="\/(company\/[^"]*|roles\/[^"]*|how\/|mission\/|ai\/|interviews\/[^"]*|community\/[^"]*|business\/[^"]*|#[^"]*)?"/g
const NUMBER = /\d[\d.,]*(?<![.,])/g
export const missing = new Set()

function say(words, raw) {
  const text = raw.trim(), numbers = text.match(NUMBER) ?? []
  if (!/\p{L}{2}/u.test(text)) return raw
  const found = words[text] ?? words[text.replace(NUMBER, '{n}')]
  if (found === undefined) { missing.add(text); return raw }
  let i = 0
  return raw.replace(text, () => found.replace(/\{n\}/g, (n) => numbers[i++] ?? n))
}

export function localise(html, lang, route) {
  const other = lang === 'tr' ? { href: route, lang: 'en', name: 'English' } : { href: `/tr${route}`, lang: 'tr', name: 'Türkçe' }
  const page = html
    .replace('<!--NAV-->', () => header(route)).replace('<!--ONWARD-->', () => (route.startsWith('/interviews/') ? '' : onward(route)))
    .replaceAll('<!--LANG-->', `<a class="lang" href="${other.href.replace(/"/g, '')}" lang="${other.lang}" hreflang="${other.lang}">${other.name}</a>`)
    .replace('</head>', '<script>try { localStorage.lang = document.documentElement.lang } catch {}</script>\n</head>')
  if (lang === 'en') return seo(page, lang, route)
  const words = JSON.parse(readFileSync(file, 'utf8'))
  return seo(page.replace(/<a class="lang"[^>]*>[^<]*<\/a>|<b translate="no">[^<]*<\/b>|<(script|style|pre|code)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->|<[^>]+>|[^<]+/g, (part) => {
    if (/^<(script|style|pre|code|!|a class="lang"|b translate="no")/.test(part) || /^<meta (?!name="description")/.test(part)) return part
    if (part[0] !== '<') return say(words, part)
    const tag = part.replace(PAGES, (m, rest = '') => `href="/tr/${rest}"`)
    return tag.replace(ATTRS, (m, name, value) => `${name}="${say(words, value)}"`)
  }).replace('<html lang="en">', '<html lang="tr">'), lang, route)
}
