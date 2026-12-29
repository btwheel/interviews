import type { Problem, Unit, UnitWithLesson } from '../types'
import { curriculum, phases } from './curriculum'

const mods = import.meta.glob<{ unit: Unit }>('./units/*.ts', { eager: true })
const lessons = import.meta.glob<string>('./units/*.md', { eager: true, query: '?raw', import: 'default' })

export { phases }

export const units: UnitWithLesson[] = curriculum
  .map((m) => {
    const u = mods[`./units/${m.id}.ts`]?.unit
    return u ? { ...u, lesson: lessons[`./units/${m.id}.md`] ?? '' } : null
  })
  .filter((u): u is UnitWithLesson => u !== null)

export const unitById: Record<string, UnitWithLesson> = Object.fromEntries(units.map((u) => [u.id, u]))

export interface ProblemRef { problem: Problem; unit: UnitWithLesson; index: number }

export const problems: ProblemRef[] = units.flatMap((unit) => unit.problems.map((problem, index) => ({ problem, unit, index })))
export const problemById: Record<string, ProblemRef> = Object.fromEntries(problems.map((r) => [r.problem.id, r]))

export const dependents = (id: string) => units.filter((u) => u.prereqs.includes(id))

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
