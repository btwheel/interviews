import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { COURSES } from './paths.mjs'

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))

// A course is any folder in courses/ with a course.json. Its folder name is its address on the site.
export const courses = () =>
  readdirSync(COURSES, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(join(COURSES, entry.name, 'course.json')))
    .map((entry) => {
      const dir = join(COURSES, entry.name)
      return { slug: entry.name, dir, ...readJson(join(dir, 'course.json')) }
    })

export const appDir = (course) => join(course.dir, course.app)
export const isBuilt = (course) => existsSync(join(appDir(course), 'index.html'))
export const builtCourses = () => courses().filter(isBuilt)

const trackFile = (slug) => join(COURSES, slug, 'content', 'track.json')
// Courses that run on kit/ have a track.json. Courses with an app of their own do not.
export const hasTrack = (slug) => existsSync(trackFile(slug))
export const readTrack = (slug) => readJson(trackFile(slug))

export const simulationCount = (slug) => {
  const dir = join(COURSES, slug, 'content', 'simulations')
  return existsSync(dir) ? readdirSync(dir).length : 0
}
