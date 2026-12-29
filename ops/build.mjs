// Builds the course apps, so the site can serve them.
//   node ops/build.mjs [slug ...]   no slug builds every course and the "Ask Claude" panel of the site pages
//   node ops/build.mjs --missing    only what has never been built
// A failed build is reported and the last good build stays in place.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { courses, hasTrack, isBuilt } from '../lib/courses.mjs'
import { ROOT, TUTOR } from '../lib/paths.mjs'

const kit = join(ROOT, 'kit'),
  args = process.argv.slice(2),
  missing = args.includes('--missing')
const wanted = args.filter((arg) => arg !== '--missing'),
  all = courses()
const unknown = wanted.filter((slug) => !all.some((course) => course.slug === slug))
if (unknown.length) {
  console.error(`No course "${unknown.join(', ')}". Known: ${all.map(({ slug }) => slug).join(', ')}`)
  process.exit(1)
}

const npm = (cwd, command, env = {}) =>
  spawnSync('npm', command, { cwd, env: { ...process.env, ...env }, stdio: 'inherit' }).status === 0
const install = (cwd) => existsSync(join(cwd, 'node_modules')) || npm(cwd, ['ci'])

const chosen = all.filter((course) => (!wanted.length || wanted.includes(course.slug)) && !(missing && isBuilt(course)))
const jobs = chosen.map((course) =>
  hasTrack(course.slug)
    ? { name: course.slug, cwd: kit, args: ['run', 'build:course'], env: { TRACK: course.slug } }
    : { name: course.slug, cwd: join(course.dir, 'app'), args: ['run', 'build'] },
)
if (!wanted.length && !(missing && existsSync(join(TUTOR, 'dist', 'widget.js'))))
  jobs.push({ name: 'tutor widget', cwd: kit, args: ['run', 'build:widget'] })

const failed = jobs.filter(({ name, cwd, args: command, env }) => {
  console.log(`\nBuilding ${name}`)
  return !(install(cwd) && npm(cwd, command, env))
})
console.log(
  failed.length ? `\nBUILD FAILED: ${failed.map(({ name }) => name).join(', ')}` : `\n${jobs.length} builds are ready`,
)
process.exitCode = failed.length ? 1 : 0
