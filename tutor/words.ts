// The words of the "Ask Claude" panel, from locales/<lang>/tutor.json. A missing word stays in English.
import type english from '../locales/en/tutor.json'

type Words = typeof english
const files = import.meta.glob<Partial<{ [K in keyof Words]: Partial<Words[K]> }>>('../locales/*/tutor.json', {
  eager: true,
  import: 'default',
})
const fileOf = (lang: string) => files[`../locales/${lang}/tutor.json`]

export const wordsOf = <K extends keyof Words>(part: K, lang = 'en') =>
  ({ ...fileOf('en')[part], ...fileOf(lang)?.[part] }) as Words[K]
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole))
