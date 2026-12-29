import type { CSSProperties } from 'react'
import type { Level, Module } from './types'
import { readSim } from './sim'
import { isSource, lang } from './i18n'
import * as en from './content.en'
import translations from 'virtual:translations'

// Translated files sit on top of the English ones. tools/check.mjs reports every file with no current translation.
const own = isSource ? undefined : await translations[lang]()
const over = <T>(base: Record<string, T>, top?: Record<string, T>) => ({
  ...base,
  ...Object.fromEntries(Object.entries(top ?? {}).map(([path, file]) => [path.replace(`/${lang}/`, '/'), file])),
})

export const track = own?.track ?? en.track
const data = over(en.data, own?.data),
  visuals = over(en.visuals, own?.visuals),
  layers = over(en.layers, own?.layers),
  lessons = over(en.lessons, own?.lessons)
const sectorFiles = over(en.sectors, own?.sectors),
  simFiles = over(en.sims, own?.sims)
const pick = <T>(files: Record<string, T>, name: string) =>
  Object.entries(files).find(([path]) => path.endsWith(`/${name}`))?.[1]

export const modules: Module[] = track.modules.flatMap((ref) => {
  const json = pick(data, `${ref.id}.json`),
    lesson = pick(lessons, `${ref.id}.md`)
  const extra = pick(layers, `${ref.id}.levels.json`)
  return json && lesson
    ? [
        {
          ...json,
          ...ref,
          lesson,
          englishOnly: !isSource && !pick(own?.lessons ?? {}, `${ref.id}.md`),
          visual: pick(visuals, `${ref.id}.visual.json`),
          levels: extra,
          questions: [...json.questions, ...(extra?.questions ?? [])],
        },
      ]
    : []
})

export const byId = (id?: string) => modules.find((m) => m.id === id)
export const titleOf = (id: string) => track.modules.find((m) => m.id === id)?.title ?? id
export const skillOf = (name?: string) => [...track.skills, ...track.repos].find((s) => s.name === name)

export const levels: Level[] = ['junior', 'mid', 'senior']
const sectorOrder = ['saas', 'fintech', 'embedded', 'commerce', 'health', 'media', 'ai-products', 'devtools']
export const sectors = Object.values(sectorFiles).sort((a, b) => sectorOrder.indexOf(a.id) - sectorOrder.indexOf(b.id))
export const sims = Object.values(simFiles)
  .map(readSim)
  .sort((a, b) => levels.indexOf(a.level) - levels.indexOf(b.level) || a.title.localeCompare(b.title))
export const simsFor = (id: string) => sims.filter((s) => s.modules.includes(id))

export type Ground = 'sky' | 'aqua' | 'dawn' | 'leaf' | 'rose' | 'butter'
const grounds: Record<string, Ground[]> = {
  frontend: ['sky', 'aqua', 'leaf', 'butter'],
  backend: ['dawn', 'butter', 'rose', 'sky'],
  ceo: ['dawn', 'sky', 'leaf', 'rose'],
  'ai-fluency': ['butter', 'leaf', 'aqua', 'dawn'],
}
export const paint = (c: Ground) => ({ '--ground': `var(--${c})` }) as CSSProperties
export const ground = (phase: number) => paint(grounds[track.slug]?.[phase - 1] ?? 'sky')

export const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
