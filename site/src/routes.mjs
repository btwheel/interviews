import { builtCourses, courses } from '../../lib/courses.mjs'
import { businessIds, guideLangs, hasBusiness, hasRole, roleIds } from '../../lib/guides.mjs'
import { LANGS, SOURCE, localPath } from '../../lib/locales.mjs'

export { localPath }

// Pages with an address of their own, in the order of the sitemap. The key names the page in locales/<lang>/messages.json.
export const fixedPages = {
  home: '/',
  mission: '/mission/',
  how: '/how/',
  ai: '/ai/',
  study: '/study/',
  company: '/company/',
  roles: '/roles/',
  interviews: '/interviews/',
  business: '/business/',
  contribute: '/contribute/',
  privacy: '/privacy/',
  terms: '/terms/',
}
export const fixedPageOf = (route) => Object.keys(fixedPages).find((name) => fixedPages[name] === route)

export const courseOf = (route) => courses().find((course) => route === `/${course.slug}/`)

// /roles/<id>/ is the guide to a job, /interviews/<id>/ is the same job in the app, /business/<id>/ is a kind of business.
export function guideOf(route) {
  const [, area, id] = /^\/(roles|interviews|business)\/([a-z0-9-]+)\/$/.exec(route) ?? []
  if (area === 'business') return hasBusiness(id) ? { area, kind: 'business', id } : undefined
  return area && hasRole(id) ? { area, kind: 'roles', id } : undefined
}

// The languages a page really exists in. A guide without a translation shows English, so it is no page of that language.
export function langsOf(route) {
  if (courseOf(route)) return [SOURCE]
  const guide = guideOf(route)
  return guide ? guideLangs(guide.kind, guide.id) : LANGS
}

// `indexed` is false where the canonical address is another page. Community courses come from the
// platform service at run time, so a static export cannot list them.
export function publicRoutes() {
  const inEveryLang = (route, indexed = true) => {
    const langs = langsOf(route)
    return LANGS.map((lang) => ({
      path: localPath(route, lang),
      route,
      lang,
      langs,
      indexed: indexed && langs.includes(lang),
    }))
  }
  return [
    ...Object.values(fixedPages).flatMap((route) => inEveryLang(route)),
    ...roleIds().flatMap((id) => [...inEveryLang(`/roles/${id}/`), ...inEveryLang(`/interviews/${id}/`, false)]),
    ...businessIds().flatMap((id) => inEveryLang(`/business/${id}/`)),
    ...builtCourses().map(({ slug }) => ({
      path: `/${slug}/`,
      route: `/${slug}/`,
      lang: SOURCE,
      langs: [SOURCE],
      indexed: true,
    })),
  ]
}
