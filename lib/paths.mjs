import { join, resolve } from 'node:path'

export const ROOT = resolve(import.meta.dirname, '..')
export const COURSES = join(ROOT, 'courses')
export const GUIDES = join(ROOT, 'guides')
export const LOCALES = join(ROOT, 'locales')
export const PAGES = join(ROOT, 'site', 'pages')
export const PUBLIC = join(ROOT, 'site', 'public')
export const HERO = join(ROOT, 'site', 'hero')
export const SKILLS = join(ROOT, 'plugin', 'skills')
export const TUTOR = join(ROOT, 'tutor')
export const OUT = join(ROOT, 'out')
