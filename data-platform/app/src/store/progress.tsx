import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { ScoreSet } from '../types'

export interface QuizAttempt {
  at: string
  score: number
  questionIds: string[]
  wrongConcepts: string[]
}

export interface LessonProgress {
  read: boolean
  attempts: QuizAttempt[]
  taskEvidence: string
  taskDone: boolean
}

export interface InterviewRecord {
  id: string
  at: string
  questionId: string
  topic: string
  question: string
  answer: string
  followUp?: string
  followUpAnswer?: string
  covered: number
  total: number
  scores: ScoreSet
  mode: 'rubric' | 'ai'
  feedback?: string
}

export interface RevisionItem {
  id: string
  lessonId: string
  concept: string
  reason: string
  exercise: string
  createdAt: string
  done: boolean
}

export interface ProgressState {
  version: 1
  plan: '14' | '21'
  startDate: string
  lessons: Record<string, LessonProgress>
  labs: Record<string, { checks: Record<number, boolean>; notes: string; done: boolean }>
  challenges: Record<string, { code: string; passed: boolean; attempts: number }>
  sql: Record<string, { query: string; passed: boolean }>
  tickets: Record<string, { answers: Record<number, string>; revealed: Record<number, boolean>; done: boolean }>
  interviews: InterviewRecord[]
  notes: Record<string, string>
  bookmarks: { path: string; label: string }[]
  revision: RevisionItem[]
  checks: Record<string, boolean>
  current: string
  apiKey: string
}

export interface ProgressRepository {
  load(): ProgressState
  save(state: ProgressState): void
}

const KEY = 'data-platform-progress-v1'

export const emptyState = (): ProgressState => ({
  version: 1,
  plan: '14',
  startDate: new Date().toISOString().slice(0, 10),
  lessons: {},
  labs: {},
  challenges: {},
  sql: {},
  tickets: {},
  interviews: [],
  notes: {},
  bookmarks: [],
  revision: [],
  checks: {},
  current: 'orientation',
  apiKey: '',
})

export const localRepository: ProgressRepository = {
  load() {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyState()
    return { ...emptyState(), ...(JSON.parse(raw) as Partial<ProgressState>) }
  },
  save(state) {
    localStorage.setItem(KEY, JSON.stringify(state))
  },
}

interface Ctx {
  state: ProgressState
  update: (fn: (s: ProgressState) => ProgressState) => void
  replace: (s: ProgressState) => void
}

const ProgressContext = createContext<Ctx | null>(null)

export function ProgressProvider({ children, repository = localRepository }: { children: ReactNode; repository?: ProgressRepository }) {
  const [state, setState] = useState<ProgressState>(() => repository.load())
  useEffect(() => repository.save(state), [state, repository])
  const update = useCallback((fn: (s: ProgressState) => ProgressState) => setState((s) => fn(s)), [])
  return <ProgressContext.Provider value={{ state, update, replace: setState }}>{children}</ProgressContext.Provider>
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress outside ProgressProvider')
  return ctx
}

export const lessonProgress = (s: ProgressState, id: string): LessonProgress =>
  s.lessons[id] ?? { read: false, attempts: [], taskEvidence: '', taskDone: false }
