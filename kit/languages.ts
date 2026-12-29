import type { Plugin } from 'vite'
import languages from '../locales/languages.json' with { type: 'json' }

const ID = 'virtual:translations'
const part = (lang: string) => `${ID}/${lang}`
const folder = (lang: string) => `@track/${lang}`
const translated = languages.map(({ code }) => code).filter((code) => code !== 'en')

// import.meta.glob needs literal paths, so the globs of each language are written here. A new language needs no code.
export const translations = (): Plugin => ({
  name: 'translations',
  resolveId: (id) => (id === ID || id.startsWith(`${ID}/`) ? `\0${id}` : undefined),
  load(id) {
    if (id === `\0${ID}`)
      return `export default { ${translated.map((lang) => `'${lang}': () => import('${part(lang)}')`).join(', ')} }`
    const lang = translated.find((code) => id === `\0${part(code)}`)
    if (!lang) return undefined
    const glob = (paths: string[], query = '') =>
      `import.meta.glob(${JSON.stringify(paths.map((path) => (path[0] === '!' ? path : `${folder(lang)}/${path}`)))}, { eager: true, import: 'default'${query} })`
    return `
export const track = Object.values(${glob(['track.json'])})[0]
export const data = ${glob(['modules/*.json', '!**/*.visual.json', '!**/*.levels.json'])}
export const visuals = ${glob(['modules/*.visual.json'])}
export const layers = ${glob(['modules/*.levels.json'])}
export const sectors = ${glob(['sectors/*.json'])}
export const sims = ${glob(['simulations/*.json'])}
export const lessons = ${glob(['modules/*.md'], ", query: '?raw'")}
`
  },
})
