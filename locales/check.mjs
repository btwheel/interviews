// Shows what is left to translate.
//   node locales/check.mjs               one line per language
//   node locales/check.mjs <language>    every missing text, by file
// A missing text is not an error, the site shows English there. A broken file or a changed {placeholder} is.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { courses, hasTrack } from '../lib/courses.mjs'
import { businessIds, departmentIds, hasGuide, readGuide, roleIds } from '../lib/guides.mjs'
import { LANGS, SOURCE, languageOf, messages } from '../lib/locales.mjs'
import { LOCALES, PUBLIC, ROOT } from '../lib/paths.mjs'
import { stale } from '../kit/tools/translate.mjs'
import { renderPage } from '../site/src/http/pages.mjs'
import { localise, missing } from '../site/src/localise.mjs'
import { publicRoutes } from '../site/src/routes.mjs'

const chosen = process.argv[2],
  others = LANGS.filter((lang) => lang !== SOURCE),
  problems = []
if (chosen && !others.includes(chosen)) {
  console.error(`Languages: ${others.join(', ')}. Add one with: npm run new language <code>`)
  process.exit(1)
}

const readJson = (lang, name) => {
  const file = join(LOCALES, lang, name)
  if (!existsSync(file)) return {}
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch (e) {
    problems.push(`locales/${lang}/${name}: ${e.message}`)
    return {}
  }
}
const flat = (value, path = '') =>
  typeof value === 'string'
    ? [[path, value]]
    : Object.entries(value).flatMap(([key, inner]) => flat(inner, path ? `${path}.${key}` : key))
const slots = (text) => [...new Set((text.match(/\{\w+\}/g) ?? []).map((slot) => slot.toLowerCase()))].sort().join()

function compare(lang, name, source) {
  const own = new Map(flat(readJson(lang, name))),
    wanted = new Map(source)
  for (const [key, text] of own) {
    if (!wanted.has(key)) problems.push(`locales/${lang}/${name}: "${key}" is not used`)
    else if (slots(wanted.get(key)) !== slots(text))
      problems.push(`locales/${lang}/${name}: "${key}" needs the places ${slots(wanted.get(key)) || 'removed'}`)
  }
  return source.filter(([key]) => !own.has(key)).map(([key]) => key)
}

// The words of the course apps are the first argument of t() in the code.
const code = (dir) =>
  readdirSync(dir, { recursive: true })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => readFileSync(join(dir, file), 'utf8'))
    .join('\n')
const courseWords = () => [
  ...new Set(
    [...code(join(ROOT, 'kit', 'src')).matchAll(/\bt\((?:'((?:[^'\\]|\\.)+)'|"([^"]+)")/g)].map(
      ([, single, double]) => single?.replaceAll("\\'", "'") ?? double,
    ),
  ),
]

const unescapeHtml = (text) =>
  text.replace(/&(amp|lt|gt|quot);/g, (_, name) => ({ amp: '&', lt: '<', gt: '>', quot: '"' })[name])
const texts = (value) =>
  typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(texts) : []
const kinds = { roles: roleIds(), business: businessIds(), company: departmentIds() }

// A page also shows texts that come from a guide or from messages.json. They have a file of their own.
async function pageTexts(lang) {
  const elsewhere = new Set(
    [
      ...texts(messages(lang)),
      ...Object.entries(kinds).flatMap(([kind, ids]) => ids.flatMap((id) => texts(readGuide(kind, id, lang)))),
    ].map((text) => text.replace(/\s+/g, ' ').trim()),
  )
  for (const id of roleIds()) elsewhere.add(readGuide('roles', id, lang).also.join(', '))
  const known = (text) => elsewhere.has(text)
  const routes = publicRoutes().filter((page) => page.lang === lang && !page.route.startsWith('/interviews/'))
  for (const { route } of [...routes, { route: '/interviews/' }]) localise(await renderPage(route, lang), lang, route)
  return [...missing]
    .filter((entry) => entry.startsWith(`${lang}\t`))
    .map((entry) => entry.slice(lang.length + 1))
    .filter((text) => !text.endsWith('| Break the Wheel') && !known(unescapeHtml(text)))
}

const shareImages = readdirSync(join(PUBLIC, 'og')).filter(
  (name) => name.endsWith(`-${SOURCE}.jpg`) && !name.startsWith('course-'),
)
const imageIn = (name, lang) => name.replace(`-${SOURCE}.jpg`, `-${lang}.jpg`)

for (const lang of chosen ? [chosen] : others) {
  const prompts = readdirSync(join(LOCALES, SOURCE, 'prompts')).filter(
    (name) => !existsSync(join(LOCALES, lang, 'prompts', name)),
  )
  const left = {
    [`locales/${lang}/pages.json`]: await pageTexts(lang),
    [`locales/${lang}/messages.json`]: compare(lang, 'messages.json', flat(readJson(SOURCE, 'messages.json'))),
    [`locales/${lang}/courses.json`]: courseWords().filter((text) => !(text in readJson(lang, 'courses.json'))),
    [`locales/${lang}/tutor.json`]: compare(lang, 'tutor.json', flat(readJson(SOURCE, 'tutor.json'))),
    [`locales/${lang}/prompts/`]: prompts,
    ...Object.fromEntries(
      Object.entries(kinds).map(([kind, ids]) => [
        `guides/${kind}/${lang}/`,
        ids.filter((id) => !hasGuide(kind, id, lang)).map((id) => `${id}.json`),
      ]),
    ),
    ...Object.fromEntries(
      courses()
        .filter(({ slug }) => hasTrack(slug))
        .map(({ slug }) => [`courses/${slug}/content/${lang}/`, stale(slug, lang)]),
    ),
    'site/public/og/ (node site/tools/share-images.mjs)': shareImages
      .map((name) => imageIn(name, lang))
      .filter((name) => !existsSync(join(PUBLIC, 'og', name))),
  }
  const open = Object.entries(left).filter(([, texts]) => texts.length)
  console.log(open.length ? `${languageOf(lang).english}, still in English:` : `${languageOf(lang).english}: complete`)
  for (const [file, texts] of open)
    console.log(
      chosen
        ? `\n${file}\n${texts.map((text) => `  ${text}`).join('\n')}`
        : `  ${String(texts.length).padStart(4)}  ${file}`,
    )
}
if (problems.length) console.log(`\n${problems.join('\n')}`)
process.exitCode = problems.length ? 1 : 0
