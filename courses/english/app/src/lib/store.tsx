import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Level } from '../content/syllabus'

export type Skill = 'watch' | 'listen' | 'shadow' | 'vocab' | 'grammar' | 'read' | 'write' | 'speak'
export const SKILLS: { id: Skill; label: string }[] = [
  { id: 'watch', label: 'Watching' },
  { id: 'listen', label: 'Listening' },
  { id: 'shadow', label: 'Shadowing' },
  { id: 'vocab', label: 'Vocabulary' },
  { id: 'grammar', label: 'Grammar' },
  { id: 'read', label: 'Reading' },
  { id: 'write', label: 'Writing' },
  { id: 'speak', label: 'Speaking' },
]

export interface WordState {
  s: 'learning' | 'known'
  box: number
  due: number
}

export interface Mistake {
  id: string
  topic: string
  original: string
  correction: string
  explanation: string
  source: 'writing' | 'speaking' | 'grammar' | 'sentence'
  date: number
  fixed?: boolean
}

export interface Feedback {
  level?: string
  scores?: Record<string, number>
  summary: string
  strengths: string[]
  errors: { original: string; correction: string; explanation: string; topic: string; severity: string }[]
  improved?: string
  phrases?: string[]
  better?: { said: string; natural: string }[]
  next: string
}

export interface WritingAttempt {
  id: string
  taskId: string
  text: string
  date: number
  feedback?: Feedback
}

export interface EpisodeLog {
  date: number
  season: number
  episode: number
  subs: Subs
  understood: number
  english: number
  note?: string
}
export type Subs = 'tr+en' | 'en' | 'none'

export interface Series {
  id: string
  title: string
  season: number
  episode: number
  subs: Subs
  log: EpisodeLog[]
}

export interface Conversation {
  id: string
  scenario: string
  date: number
  turns: { who: 'me' | 'ai'; text: string }[]
  feedback?: Feedback
}

export interface SavedWord {
  word: string
  sentence: string
  source: string
  date: number
}

export interface State {
  level: Level
  goal: number
  log: Record<string, Partial<Record<Skill, number>>>
  words: Record<string, WordState>
  listPos: Record<string, number>
  ygPos: Record<string, number>
  grammar: Record<string, { tries: number; right: number; last: number; quiz?: number }>
  mistakes: Mistake[]
  writing: WritingAttempt[]
  series: Series[]
  reading: Record<string, { pos: number; title: string; updated: number }>
  saved: SavedWord[]
  shadow: Record<string, { reps: number; last: number }>
  conversations: Conversation[]
  done: Record<string, number>
}

const KEY = 'english-studio-v1'
const initial: State = {
  level: 'B1',
  goal: 45,
  log: {},
  words: {},
  listPos: {},
  ygPos: {},
  grammar: {},
  mistakes: [],
  writing: [],
  series: [],
  reading: {},
  saved: [],
  shadow: {},
  conversations: [],
  done: {},
}

function load(): State {
  try {
    return { ...initial, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<State>) }
  } catch {
    return initial
  }
}

export const today = () => new Date().toLocaleDateString('sv-SE')
export const dayNumber = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000)
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

type Update = (fn: (s: State) => State) => void
const Ctx = createContext<{ state: State; update: Update }>({ state: initial, update: () => {} })

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])
  useEffect(() => {
    const sync = (e: StorageEvent) => e.key === KEY && setState(load())
    addEventListener('storage', sync)
    return () => removeEventListener('storage', sync)
  }, [])
  const update = useCallback<Update>((fn) => setState(fn), [])
  return <Ctx.Provider value={{ state, update }}>{children}</Ctx.Provider>
}

export const useStore = () => useContext(Ctx)

export function addMinutes(s: State, skill: Skill, minutes: number): State {
  const d = today()
  const day = s.log[d] ?? {}
  return { ...s, log: { ...s.log, [d]: { ...day, [skill]: (day[skill] ?? 0) + minutes } } }
}

// Counts a minute of study for every minute the page stays open and visible.
export function useStudyTimer(skill: Skill) {
  const { update } = useStore()
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState !== 'visible') return
      update((s) => addMinutes(s, skill, 1))
    }, 60_000)
    return () => clearInterval(t)
  }, [skill, update])
}

export function streak(log: State['log']) {
  let n = 0
  const d = new Date()
  const has = (x: Date) => Object.values(log[x.toLocaleDateString('sv-SE')] ?? {}).some((m) => (m ?? 0) > 0)
  if (!has(d)) d.setDate(d.getDate() - 1)
  while (has(d)) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export function addMistakes(s: State, errors: Feedback['errors'], source: Mistake['source']): State {
  const fresh = errors
    .filter((e) => e.severity !== 'style')
    .map((e) => ({
      id: uid(),
      topic: e.topic,
      original: e.original,
      correction: e.correction,
      explanation: e.explanation,
      source,
      date: Date.now(),
    }))
  return { ...s, mistakes: [...fresh, ...s.mistakes].slice(0, 500) }
}

export function weakTopics(s: State) {
  const score: Record<string, number> = {}
  for (const m of s.mistakes) if (!m.fixed) score[m.topic] = (score[m.topic] ?? 0) + 1
  for (const [id, g] of Object.entries(s.grammar)) {
    const wrong = g.tries - g.right
    if (g.tries >= 5 && g.right / g.tries < 0.7) score[id] = (score[id] ?? 0) + Math.ceil(wrong / 2)
  }
  return Object.entries(score).sort((a, b) => b[1] - a[1])
}
