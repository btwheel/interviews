import { roleIds, readGuide } from '../../../lib/guides.mjs'
import { fill, messages } from '../../../lib/locales.mjs'
import { courseOf, fixedPageOf, guideOf } from '../routes.mjs'

export const SITE_URL = (process.env.SITE_URL ?? 'https://breakthewheel.org').replace(/\/$/, '')
export const BRAND = 'Break the Wheel'
export const at = (path) => SITE_URL + path

const LIMIT = 160
const withMore = (line, more) => `${line} ${more.find((text) => line.length + text.length < LIMIT) ?? ''}`.trim()
const shorten = (text) =>
  text.length <= LIMIT ? text : text.slice(0, LIMIT).replace(/^([\s\S]*[.!?])\s[\s\S]*$/, '$1')
const unescape_ = (s) =>
  s.replace(/&(amp|lt|gt|quot|#39);/g, (whole, name) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[name])

export function describeFixed(name, lang) {
  const { title, description } = messages(lang).pages[name],
    n = roleIds().length
  return { title: fill(title, { n }), description: fill(description, { n }) }
}

// What a page is about: its share image, title, description, breadcrumbs and, for study material, its structured data.
export function describe(route, lang, html) {
  const text = messages(lang),
    name = fixedPageOf(route)
  if (name)
    return { image: name, ...describeFixed(name, lang), trail: name === 'home' ? [] : [[text.pages[name].name, route]] }

  const guide = guideOf(route)
  if (guide) {
    const { area, kind, id } = guide,
      inApp = area === 'interviews'
    const { title, line } = readGuide(kind, id, lang),
      words = kind === 'business' ? text.business : text.role
    return {
      image: kind === 'business' ? `business-${id}` : `role-${id}`,
      title: fill(inApp ? text.practice.title : words.title, { title }),
      description: inApp ? withMore(fill(text.practice.description, { title }), [line]) : withMore(line, words.more),
      trail: [
        [text.pages[area].name, `/${area}/`],
        [title, route],
      ],
      learn: { '@type': 'LearningResource', name: title, learningResourceType: words.type, teaches: line },
    }
  }

  const course = courseOf(route)
  if (course) {
    const description = shorten(course.summary)
    return {
      image: `course-${course.slug}`,
      title: course.pageTitle,
      description,
      trail: [
        [text.pages.interviews.name, '/interviews/'],
        [course.title, route],
      ],
      learn: { '@type': 'Course', name: course.title, description, provider: { '@id': at('/#org') } },
    }
  }

  // Pages this file does not know, such as a community course, keep what their template wrote.
  const title = /<title>([^<]*?)(?: \| Break the Wheel)?<\/title>/.exec(html)?.[1] ?? BRAND
  const lead =
    /<p class="lead">([^<]*)<\/p>/.exec(html)?.[1] ??
    /<meta name="description" content="([^"]*)"/.exec(html)?.[1] ??
    text.pages.home.description
  return {
    image: 'interviews',
    title: unescape_(title),
    description: shorten(unescape_(lead)),
    trail: [[unescape_(title), route]],
  }
}
