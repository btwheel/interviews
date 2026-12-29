import { hosted } from '../../tutor/hosted'
import registry from '../../locales/languages.json'

interface Language {
  code: string
  name: string
  english: string
  locale: string
  draft?: boolean
}
const SOURCE = 'en'
// A draft language shows on the local site only.
export const languages = (registry as Language[]).filter(({ draft }) => !draft || !hosted)

// The widget runs on site pages, where the address sets the language.
const wanted = import.meta.env.MODE === 'widget' ? document.documentElement.lang : localStorage.getItem('lang')
const language = languages.find(({ code }) => code === wanted) ?? languages[0]
export const lang = language.code
export const isSource = lang === SOURCE
export const setLang = (code: string) => {
  localStorage.setItem('lang', code)
  location.reload()
}

// The start of the address of a site page in this language.
export const sitePrefix = isSource ? '' : `/${lang}`

const files = import.meta.glob<Record<string, string>>('../../locales/*/courses.json', { import: 'default' })
const words = (await files[`../../locales/${lang}/courses.json`]?.()) ?? {}

// A translation can write {Level} for {level} when the value needs a capital letter there.
export const t = (text: string, vars: Record<string, string | number> = {}) =>
  (words[text] ?? text).replace(/\{(\w)(\w*)\}/g, (whole, first: string, rest: string) => {
    const small = first.toLowerCase() + rest
    if (first + rest in vars) return String(vars[first + rest])
    return small in vars ? String(vars[small]).replace(/^./u, (c) => c.toLocaleUpperCase('en')) : whole
  })

// The prompts stay in English, which assistants follow well. This line sets the language of the conversation.
export const speak = isSource ? '' : `\n\nTalk to me in ${language.english}. Keep technical terms in English.`
