import { tr } from './tr'

export type Lang = 'en' | 'tr'
// The widget runs on site pages, where the address sets the language.
export const lang: Lang = (import.meta.env.MODE === 'widget' ? document.documentElement.lang : localStorage.getItem('lang')) === 'tr' ? 'tr' : 'en'
export const setLang = (l: Lang) => { localStorage.setItem('lang', l); location.reload() }

export const t = (text: string, vars: Record<string, string | number> = {}) =>
  (lang === 'tr' ? tr[text] ?? text : text).replace(/\{(\w+)\}/g, (all, k) => String(vars[k] ?? all))

// The prompts stay in English, which assistants follow well. This line sets the language of the conversation.
export const speak = lang === 'tr' ? '\n\nTalk to me in Turkish. Keep technical terms in English.' : ''
