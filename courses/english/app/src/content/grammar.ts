import { SYLLABUS, type SyllabusItem } from './syllabus'

export interface GrammarDetail {
  id: string
  summary: string
  tr: string
  form: [string, string, string][]
  rules: string[]
  examples: string[]
  mistakes: { wrong: string; right: string; why: string }[]
  exercises: { q: string; a: string[]; hint?: string }[]
  quiz: { q: string; options: string[]; answer: number; why: string }[]
  oxford?: string
}

export type Topic = SyllabusItem & { detail?: GrammarDetail }

const files = import.meta.glob<GrammarDetail[]>('./grammar/g_*.json', { eager: true, import: 'default' })
const details = Object.fromEntries(
  Object.values(files)
    .flat()
    .map((d) => [d.id, d]),
)

export const TOPICS: Topic[] = SYLLABUS.map((s) => ({ ...s, detail: details[s.id] }))
export const topicById = Object.fromEntries(TOPICS.map((t) => [t.id, t]))

const norm = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/[.!?]$/, '')
export const isRight = (given: string, answers: string[]) => answers.some((a) => norm(a) === norm(given))
