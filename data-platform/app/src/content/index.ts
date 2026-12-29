import type { Lesson, LessonExtras, LessonPrimer, LessonVisual, MediaItem } from '../types'
import { roadmap } from './roadmap'

const bodies = import.meta.glob('./lessons/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const extras = import.meta.glob(['./lessons/*.json', '!./lessons/*.primer.json', '!./lessons/*.visual.json', '!./lessons/*.media.json'], { import: 'default', eager: true }) as Record<string, LessonExtras>
const visuals = import.meta.glob('./lessons/*.visual.json', { import: 'default', eager: true }) as Record<string, LessonVisual>
const media = import.meta.glob('./lessons/*.media.json', { import: 'default', eager: true }) as Record<string, { items: MediaItem[] }>
const primers = import.meta.glob('./lessons/*.primer.json', { import: 'default', eager: true }) as Record<string, LessonPrimer>

export const lessons: Lesson[] = roadmap
  .filter((n) => bodies[`./lessons/${n.id}.md`])
  .map((node) => ({
    node,
    body: bodies[`./lessons/${node.id}.md`],
    extras: extras[`./lessons/${node.id}.json`] ?? { quiz: [], interview: [], task: { title: '', steps: [], evidence: '' } },
    primer: primers[`./lessons/${node.id}.primer.json`],
    visual: visuals[`./lessons/${node.id}.visual.json`],
    media: media[`./lessons/${node.id}.media.json`]?.items,
  }))

export const lessonById: Record<string, Lesson> = Object.fromEntries(lessons.map((l) => [l.node.id, l]))

export interface Heading {
  depth: number
  text: string
  slug: string
}

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[`*_]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export function headings(md: string): Heading[] {
  const out: Heading[] = []
  let fence = false
  for (const line of md.split('\n')) {
    if (line.startsWith('```')) fence = !fence
    if (fence) continue
    const m = /^(#{2,3})\s+(.*)$/.exec(line)
    if (m) out.push({ depth: m[1].length, text: m[2].trim(), slug: slugify(m[2]) })
  }
  return out
}

export function section(md: string, title: string): string {
  const lines = md.split('\n')
  const start = lines.findIndex((l) => l.trim().toLowerCase() === `## ${title}`.toLowerCase())
  if (start < 0) return ''
  const rest = lines.slice(start + 1)
  const end = rest.findIndex((l) => l.startsWith('## '))
  return rest.slice(0, end < 0 ? undefined : end).join('\n').trim()
}
