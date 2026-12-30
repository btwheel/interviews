import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { SYLLABUS } from './app/src/content/syllabus.ts'

const dir = join(import.meta.dirname, 'app/src/content/grammar')
const details = readdirSync(dir)
  .filter((name) => /^g_.*\.json$/.test(name))
  .flatMap((name) => JSON.parse(readFileSync(join(dir, name), 'utf8')))
const summaries = Object.fromEntries(details.map(({ id, summary }) => [id, summary]))
const levels = [...new Set(SYLLABUS.map(({ level }) => level))]
export default levels.map((level) => ({
  title: `Grammar, level ${level}`,
  items: SYLLABUS.filter((topic) => topic.level === level).map(({ id, title }) => ({ title, summary: summaries[id] })),
}))
