import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { all as allBusinesses } from '../guides/business/list.mjs'
import { districts } from '../guides/company/list.mjs'
import { all as allRoles, roles } from '../guides/roles/list.mjs'
import { LANGS, SOURCE } from './locales.mjs'
import { GUIDES } from './paths.mjs'

// kind is a folder of guides/: roles, business or company. English is in the folder itself, a translation in <kind>/<lang>/.
export const guideFile = (kind, id, lang = SOURCE) => join(GUIDES, kind, lang === SOURCE ? '' : lang, `${id}.json`)
export const hasGuide = (kind, id, lang) => existsSync(guideFile(kind, id, lang))
export const readGuide = (kind, id, lang) =>
  JSON.parse(readFileSync(guideFile(kind, id, hasGuide(kind, id, lang) ? lang : SOURCE), 'utf8'))
export const guideLangs = (kind, id) => LANGS.filter((lang) => hasGuide(kind, id, lang))

// An id can be in list.mjs before its guide is written. Only finished guides are shown.
export const hasRole = (id) => allRoles.includes(id) && hasGuide('roles', id)
export const hasBusiness = (id) => allBusinesses.includes(id) && hasGuide('business', id)
export const roleIds = () => allRoles.filter(hasRole)
export const businessIds = () => allBusinesses.filter(hasBusiness)
export const departmentIds = () =>
  districts.flatMap((district) => district.rooms).filter((id) => hasGuide('company', id))

export const rolesNamed = (ids, lang) =>
  ids.filter(hasRole).map((id) => ({ id, title: readGuide('roles', id, lang).title }))
export const rolesIn = (department) => (roles[department] ?? []).filter(hasRole)
export const departmentOf = (role) => Object.keys(roles).find((department) => roles[department].includes(role))
export const districtOf = (department) => districts.find((district) => district.rooms.includes(department))
