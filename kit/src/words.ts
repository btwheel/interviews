import { categories, data as english, sectors as englishSectors } from './content.en'
import { isSource, lang, t } from './i18n'
import { modules, sectors } from './track'
import type { Category, Keyword, Module, Sector } from './types'

export interface Use extends Keyword {
  module?: Module
  sector?: Sector
  known: string
}
export interface Entry {
  slug: string
  term: string
  names: string[]
  category: Category
  uses: Use[]
  english: string
}

// One character in, one character out, so a match position in the folded text is also its position in the original.
const foldChar = (c: string) => {
  const base = c === 'ı' ? 'i' : c.normalize('NFD')[0].toLowerCase()
  return /[\p{L}\p{N}+]/u.test(base) ? base : ' '
}
export const fold = (s: string) => Array.from(s, foldChar).join('')
export const tokens = (s: string) => fold(s).split(' ').filter(Boolean)

const uses: Use[] = [
  ...modules.flatMap((module) => module.keywords.map((k) => ({ ...k, module, known: `${module.id}/${k.term}` }))),
  ...sectors.flatMap((sector) => sector.keywords.map((k) => ({ ...k, sector, known: `${sector.id}/${k.term}` }))),
]
const englishMeaning = new Map(
  isSource
    ? []
    : [...Object.values(englishSectors), ...Object.values(english)]
        .flatMap((x) => x.keywords)
        .map((k) => [k.term, k.meaning]),
)

const placed = new Set(categories.flatMap((c) => c.terms).flatMap((line) => line.toLowerCase().split('|')))
const other: Category = {
  id: 'other',
  icon: 'doc',
  title: { en: 'Other', [lang]: t('Other') },
  terms: [...new Set(uses.map((u) => u.term).filter((x) => !placed.has(x.toLowerCase())))],
}
const all = [...categories, other]

export const entries: Entry[] = all
  .flatMap((category) =>
    category.terms.flatMap((line) => {
      const names = line.split('|'),
        wanted = names.map((n) => n.toLowerCase())
      const found = uses.filter((u) => wanted.includes(u.term.toLowerCase()))
      if (!found.length) return []
      const term = found[0].term
      return [
        {
          slug: tokens(term).join('-'),
          term,
          names: names.filter((n) => n.toLowerCase() !== term.toLowerCase()),
          category,
          uses: found,
          english: found.map((u) => englishMeaning.get(u.term) ?? '').join(' '),
        },
      ]
    }),
  )
  .sort((a, b) => a.term.localeCompare(b.term, 'en', { numeric: true }))

const byTerm = new Map(entries.flatMap((e) => e.uses.map((u) => [u.term, e])))
export const entryOf = (term: string) => byTerm.get(term)
export const used = all.filter((c) => entries.some((e) => e.category === c))
export const label = (c: Category) => c.title[lang] ?? c.title.en

// A term can appear in several modules. Knowing it in one place counts everywhere.
export const knownTerms = (known: string[]) => new Set(known.map((id) => id.slice(id.indexOf('/') + 1)))
export const isKnown = (e: Entry, terms: Set<string>) => e.uses.some((u) => terms.has(u.term))
export const setKnown = (known: string[], e: Entry, on: boolean) => {
  const rest = known.filter((id) => !e.uses.some((u) => u.term === id.slice(id.indexOf('/') + 1)))
  return on ? [...rest, e.uses[0].known] : rest
}

const squeeze = (s: string) => tokens(s).join(' ')
const indexed = entries.map((entry) => {
  const names = [entry.term, ...entry.names].map(squeeze)
  return {
    entry,
    names,
    text: ` ${squeeze(`${entry.uses.map((u) => `${u.meaning} ${u.say}`).join(' ')} ${entry.english}`)}`,
  }
})

const nameScore = (name: string, q: string) => {
  if (name === q || name.replaceAll(' ', '') === q.replaceAll(' ', '')) return 100
  if (name.startsWith(q)) return 80
  if (` ${name}`.includes(` ${q}`)) return 60
  return q.length > 2 && name.includes(q) ? 40 : 0
}

function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + +(a[i - 1] !== b[j - 1]))
    row = next
  }
  return row[b.length]
}

export function search(query: string): { hits: Entry[]; close: boolean } {
  const words = tokens(query),
    q = words.join(' ')
  if (!q) return { hits: entries, close: false }
  const rank = (score: (x: (typeof indexed)[number]) => number) =>
    indexed
      .map((x) => ({ entry: x.entry, score: score(x) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.entry)
  const hits = rank(({ names, text }) => {
    const best = Math.max(...names.map((n, i) => nameScore(n, q) - (i ? 5 : 0)))
    if (best > 0) return best
    const all = ` ${names.join(' ')}`
    if (words.every((w) => all.includes(` ${w}`))) return 30
    return words.every((w) => w.length > 1 && (all.includes(` ${w}`) || text.includes(` ${w}`))) ? 10 : 0
  })
  if (hits.length) return { hits, close: false }
  const near = rank(({ names }) => {
    const parts = names.flatMap((n) => n.split(' '))
    let total = 0
    for (const w of words) {
      const best = Math.min(...parts.map((p) => distance(w, p)))
      if (best > (w.length > 6 ? 2 : w.length > 3 ? 1 : 0)) return 0
      total += best
    }
    return 10 - total
  })
  return { hits: near, close: near.length > 0 }
}

const siblings = (e: Entry) => {
  const at = new Set(e.uses.map((u) => u.module?.id ?? u.sector?.id))
  const near = (x: Entry) => +x.uses.some((u) => at.has(u.module?.id ?? u.sector?.id))
  return entries
    .filter((x) => x !== e && x.category === e.category)
    .sort((a, b) => near(b) - near(a))
    .slice(0, 6)
}

// Reads the full question text, so it runs only when a word is opened.
export function detail(e: Entry) {
  const names = [...new Set(e.uses.map((u) => squeeze(u.term)))]
  const mentions = (text: string) => {
    const s = ` ${squeeze(text)} `
    return names.some((n) => s.includes(` ${n} `))
  }
  const questions = e.uses.flatMap((u) =>
    (u.module ?? u.sector)!.questions
      .filter((q) => mentions(`${q.q} ${q.answer}`))
      .map((q) => ({
        q: q.q,
        level: q.level,
        to: u.module ? `/m/${u.module.id}/practice` : `/sector?sector=${u.sector!.id}`,
      })),
  )
  return { questions: questions.slice(0, 3), related: siblings(e) }
}
