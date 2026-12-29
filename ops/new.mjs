// Sets up the files of something new, so you only have to write.
//   npm run new role <id> <department>             a job, for example: tax-advisor finance
//   npm run new business <id> <group>              a kind of business, for example: repair-shop sell
//   npm run new course <id> "<title>"              an interactive course
//   npm run new language <code> <name> <english> <locale>   for example: de Deutsch German de_DE
// It never overwrites a file. The checkers then list what is still empty.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { businessIds, roleIds } from '../lib/guides.mjs'
import { LANGS } from '../lib/locales.mjs'
import { COURSES, GUIDES, LOCALES, ROOT } from '../lib/paths.mjs'
import { groups } from '../guides/business/list.mjs'
import { districts } from '../guides/company/list.mjs'

const usage = () =>
  readFileSync(import.meta.filename, 'utf8')
    .split('\n')
    .filter((line) => line.startsWith('//   '))
    .map((line) => line.slice(5))
    .join('\n')
const stop = (message) => {
  console.error(message)
  process.exit(1)
}
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const [what, id, ...rest] = process.argv.slice(2)

const created = []
function write(file, content) {
  if (existsSync(file)) stop(`${relative(ROOT, file)} is already there.`)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, typeof content === 'string' ? content : `${JSON.stringify(content, null, 2)}\n`)
  created.push(relative(ROOT, file))
}
function edit(file, from, to) {
  const text = readFileSync(file, 'utf8')
  if (!text.includes(from)) stop(`Could not find ${from} in ${relative(ROOT, file)}.`)
  writeFileSync(
    file,
    text.replace(from, () => to),
  )
  created.push(`${relative(ROOT, file)} (changed)`)
}

// The shape of a finished file with empty texts. Values that are not free text stay, as an example.
const KEEP = new Set(['level', 'minutes', 'icon', 'accent'])
const blank = (value, key) => {
  if (Array.isArray(value)) return value.map((entry) => blank(entry, key))
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([name, inner]) => [name, KEEP.has(name) ? inner : blank(inner, name)]),
    )
  return typeof value === 'string' ? '' : value
}
const needId = (taken) => {
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id ?? ''))
    stop(`The id is lower case with hyphens, such as tax-advisor.\n\n${usage()}`)
  if (taken.includes(id)) stop(`"${id}" is already there.`)
}

const makers = {
  role([department]) {
    needId(roleIds())
    const known = districts.flatMap(({ rooms }) => rooms)
    if (!known.includes(department)) stop(`Which department? ${known.join(', ')}`)
    const list = join(GUIDES, 'roles', 'list.mjs'),
      line = new RegExp(`^  ${department}: \\[.*\\],$`, 'm').exec(readFileSync(list, 'utf8'))?.[0]
    write(join(GUIDES, 'roles', `${id}.json`), {
      ...blank(readJson(join(GUIDES, 'roles', 'product-manager.json'))),
      id,
    })
    if (line) edit(list, line, line.replace(/\],$/, `, '${id}'],`))
    else edit(list, 'export const roles = {\n', `export const roles = {\n  ${department}: ['${id}'],\n`)
    return ['Read guides/roles/ROLES.md, then fill in the file.', `node guides/check.mjs roles ${id}`]
  },
  business([group]) {
    needId(businessIds())
    const found = groups.find((entry) => entry.id === group)
    if (!found) stop(`Which group? ${groups.map((entry) => entry.id).join(', ')}`)
    write(join(GUIDES, 'business', `${id}.json`), {
      ...blank(readJson(join(GUIDES, 'business', 'online-shop.json'))),
      id,
    })
    const last = `'${found.ids.at(-1)}'] }`
    edit(join(GUIDES, 'business', 'list.mjs'), last, last.replace('] }', `, '${id}'] }`))
    return ['Read guides/business/BUSINESS.md, then fill in the file.', `node guides/check.mjs business ${id}`]
  },
  course([title]) {
    needId(existsSync(join(COURSES, id ?? '')) ? [id] : [])
    if (!title) stop('Give the course a title, such as "Data analyst".')
    const model = join(COURSES, 'ceo'),
      dir = join(COURSES, id),
      first = 'first-lesson'
    const track = readJson(join(model, 'content', 'track.json'))
    write(join(dir, 'course.json'), {
      title,
      line: '',
      role: '',
      summary: '',
      pageTitle: '',
      kind: 'business',
      order: 9,
      jobs: [],
      app: 'dist',
      content: ['content'],
    })
    write(join(dir, 'content', 'track.json'), {
      ...blank(track),
      slug: id,
      title,
      accent: track.accent,
      phases: [{ n: 1, title: 'Understand', note: '' }],
      modules: [{ id: first, title: 'First lesson', phase: 1, prereqs: [] }],
    })
    write(join(dir, 'content', 'words.json'), [])
    for (const part of ['', '.levels', '.visual']) {
      const file = join(model, 'content', 'modules', `the-job${part}.json`)
      if (existsSync(file))
        write(join(dir, 'content', 'modules', `${first}${part}.json`), {
          ...blank(readJson(file)),
          ...(part ? {} : { id: first }),
        })
    }
    const headings = [
      'The idea in one minute',
      'How it works',
      'Choices and trade-offs',
      'Where it breaks',
      'What AI gets wrong here',
      'In the interview',
    ]
    write(join(dir, 'content', 'modules', `${first}.md`), headings.map((heading) => `## ${heading}\n`).join('\n'))
    return [
      'Read kit/docs/AUTHORING.md, then write the first lesson.',
      `node kit/tools/check.mjs ${id}`,
      `node ops/build.mjs ${id}`,
    ]
  },
  language([name, english, locale]) {
    if (!/^[a-z]{2,3}(-[a-z]+)?$/.test(id ?? ''))
      stop(`The code is two or three lower case letters, such as de.\n\n${usage()}`)
    if (LANGS.includes(id)) stop(`"${id}" is already there.`)
    if (!name || !english || !/^[a-z]{2,3}_[A-Z]{2}$/.test(locale ?? ''))
      stop('Example: npm run new language de Deutsch German de_DE')
    for (const file of ['pages', 'messages', 'courses', 'tutor']) write(join(LOCALES, id, `${file}.json`), {})
    edit(
      join(LOCALES, 'languages.json'),
      ' }\n]',
      ` },\n  { "code": "${id}", "name": "${name}", "english": "${english}", "locale": "${locale}", "draft": true }\n]`,
    )
    return [
      'Read locales/README.md. A draft is only on your own computer until "draft" is removed.',
      `npm start, then open http://localhost:4319/${id}/`,
      `node locales/check.mjs ${id}`,
    ]
  },
}

if (!Object.hasOwn(makers, what ?? '')) stop(`What is new?\n\n${usage()}`)
const next = makers[what](rest)
console.log(`${created.map((file) => `  ${file}`).join('\n')}\n\nNext:\n${next.map((step) => `  ${step}`).join('\n')}`)
