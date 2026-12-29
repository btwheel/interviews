import { builtCourses } from '../../../lib/courses.mjs'
import { businessIds, readGuide, roleIds } from '../../../lib/guides.mjs'
import { SOURCE, languages, localPath } from '../../../lib/locales.mjs'
import { fixedPages, publicRoutes } from '../routes.mjs'
import { BRAND, at, describeFixed } from './describe.mjs'

export function sitemap() {
  const urls = publicRoutes()
    .filter((page) => page.indexed)
    .map((page) => {
      const alternates =
        page.langs.length > 1
          ? [...page.langs.map((lang) => [lang, localPath(page.route, lang)]), ['x-default', page.route]]
          : []
      return `<url><loc>${at(page.path)}</loc>${alternates.map(([lang, path]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${at(path)}"/>`).join('')}</url>`
    })
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`
}

export const robots = () => `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${at('/sitemap.xml')}\n`

export function llms() {
  const link = (title, path, line) => `- [${title}](${at(path)}): ${line}`
  const guides = (kind, ids) =>
    ids.map((id) => {
      const guide = readGuide(kind, id)
      return link(guide.title, `/${kind}/${id}/`, guide.line)
    })
  const translations = languages
    .filter(({ code }) => code !== SOURCE)
    .map(({ code, english }) => `under /${code}/ in ${english}`)
  return [
    `# ${BRAND}`,
    '',
    `> Free, open source interview preparation. Learn any job in plain words and practise its interview with your own AI. Pages are in English, and ${translations.join(', ')}.`,
    '',
    '## Start here',
    '',
    ...Object.entries(fixedPages).map(([name, route]) => {
      const page = describeFixed(name, SOURCE)
      return link(page.title, route, page.description)
    }),
    '',
    '## Job interview guides',
    '',
    ...guides('roles', roleIds()),
    '',
    '## Business guides',
    '',
    ...guides('business', businessIds()),
    '',
    '## Courses',
    '',
    ...builtCourses().map((course) => link(course.title, `/${course.slug}/`, course.summary)),
    '',
  ].join('\n')
}
