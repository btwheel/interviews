import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { all as businessIds } from './business/list.mjs'
import { workspaces } from './render.mjs'
import { hasRole } from './roles.mjs'
import { all as roleIds } from './roles/list.mjs'

export const LANGS = ['en', 'tr']
export const jobs = () => roleIds.filter(hasRole)
export const businesses = () => businessIds.filter((id) => existsSync(join(import.meta.dirname, 'business', `${id}.json`)))
export const courses = () => workspaces().filter((w) => existsSync(join(import.meta.dirname, '..', w.slug, w.app, 'index.html')))
export const localPath = (route, lang) => (lang === 'tr' ? `/tr${route}` : route)

// `indexed` is false where the canonical address is another page. Community courses come from the
// platform service at run time, so a static export cannot list them.
export function publicRoutes() {
  const both = (route, indexed = true) => LANGS.map((lang) => ({ path: localPath(route, lang), route, lang, langs: LANGS, indexed }))
  return [
    ...['/', '/mission/', '/how/', '/ai/', '/company/', '/roles/', '/interviews/', '/business/'].flatMap((r) => both(r)),
    ...jobs().flatMap((id) => [...both(`/roles/${id}/`), ...both(`/interviews/${id}/`, false)]),
    ...businesses().flatMap((id) => both(`/business/${id}/`)),
    ...courses().map((w) => ({ path: `/${w.slug}/`, route: `/${w.slug}/`, lang: 'en', langs: ['en'], indexed: true })),
  ]
}
