import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { LOCALES } from './paths.mjs'

// Every language of the site. English is the source; the others live in locales/<code>/ and fall back to it.
// A language with "draft": true is on the local site only, so people can work on it before it is public.
export const languages = JSON.parse(readFileSync(join(LOCALES, 'languages.json'), 'utf8')).filter(
  ({ draft }) => !draft || !process.env.HOSTED,
)
export const SOURCE = 'en'
export const LANGS = languages.map((language) => language.code)
export const languageOf = (code) => languages.find((language) => language.code === code)

// English has no prefix: /roles/ is English and /tr/roles/ is Turkish.
export const localPath = (route, lang) => (lang === SOURCE ? route : `/${lang}${route}`)
export const splitPath = (path) => {
  const [, first] = path.split('/')
  const prefixed = first !== SOURCE && LANGS.includes(first)
  return prefixed ? { lang: first, route: path.slice(first.length + 1) } : { lang: SOURCE, route: path }
}

const localeFile = (lang, ...name) => join(LOCALES, lang, ...name)
const readJson = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {})
const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value)
const over = (source, translated = {}) =>
  Object.fromEntries(
    Object.entries(source).map(([key, value]) => [
      key,
      isObject(value) ? over(value, translated[key]) : (translated[key] ?? value),
    ]),
  )

// Texts that do not come from a page template: titles, descriptions, names of departments. Missing keys stay in English.
export const messages = (lang) =>
  over(readJson(localeFile(SOURCE, 'messages.json')), readJson(localeFile(lang, 'messages.json')))

// The words of the page templates, English to the other language.
export const pageWords = (lang) => readJson(localeFile(lang, 'pages.json'))

export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (whole, key) => values[key] ?? whole)

export function prompt(name, lang, values = {}) {
  const translated = localeFile(lang, 'prompts', `${name}.md`)
  return fill(
    readFileSync(existsSync(translated) ? translated : localeFile(SOURCE, 'prompts', `${name}.md`), 'utf8').trimEnd(),
    values,
  )
}
