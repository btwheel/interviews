import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Lang } from '../types'
import { units, type ProblemRef } from '../content'

export interface Solve {
  at: number
  lang: Lang
  attempts: number
  hintsUsed: number
  reviewedAt?: number
  reviews: number
}

interface State {
  solved: Record<string, Solve>
  attempts: Record<string, number>
  code: Record<string, string>
  quiz: Record<string, { score: number; total: number; at: number }>
  read: Record<string, number>
  notes: Record<string, string>
  lang: Lang
  days: string[]
  ext: Record<string, number>
}

const KEY = 'algorithms-progress-v1'
const empty: State = {
  solved: {},
  attempts: {},
  code: {},
  quiz: {},
  read: {},
  notes: {},
  lang: 'ts',
  days: [],
  ext: {},
}

function load(): State {
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return empty
  }
}

const today = () => new Date().toISOString().slice(0, 10)

export type UnitStatus = 'locked' | 'ready' | 'started' | 'done'

interface Api extends State {
  markSolved: (id: string, lang: Lang, hintsUsed: number) => void
  markAttempt: (id: string) => void
  saveCode: (key: string, code: string) => void
  saveQuiz: (unit: string, score: number, total: number) => void
  markRead: (unit: string) => void
  saveNote: (key: string, text: string) => void
  setLang: (l: Lang) => void
  toggleExt: (key: string) => void
  markReviewed: (id: string) => void
  unitProgress: (id: string) => { solved: number; total: number; quiz: boolean; read: boolean }
  unitStatus: (id: string) => UnitStatus
  isUnitDone: (id: string) => boolean
  dueReviews: (all: ProblemRef[]) => ProblemRef[]
  streak: number
  reset: () => void
}

const Ctx = createContext<Api | null>(null)
export const useProgress = () => useContext(Ctx)!

const REVIEW_DAYS = [3, 7, 21, 60]

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [s, set] = useState<State>(load)
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(s))
  }, [s])

  const touch = (st: State): State =>
    st.days.at(-1) === today() ? st : { ...st, days: [...st.days, today()].slice(-400) }

  const markSolved = useCallback(
    (id: string, lang: Lang, hintsUsed: number) =>
      set((st) =>
        touch({
          ...st,
          solved: {
            ...st.solved,
            [id]: st.solved[id]
              ? { ...st.solved[id], lang }
              : { at: Date.now(), lang, attempts: (st.attempts[id] ?? 0) + 1, hintsUsed, reviews: 0 },
          },
        }),
      ),
    [],
  )
  const markAttempt = useCallback(
    (id: string) => set((st) => touch({ ...st, attempts: { ...st.attempts, [id]: (st.attempts[id] ?? 0) + 1 } })),
    [],
  )
  const saveCode = useCallback(
    (key: string, code: string) => set((st) => ({ ...st, code: { ...st.code, [key]: code } })),
    [],
  )
  const saveQuiz = useCallback(
    (unit: string, score: number, total: number) =>
      set((st) =>
        touch({
          ...st,
          quiz: { ...st.quiz, [unit]: { score: Math.max(score, st.quiz[unit]?.score ?? 0), total, at: Date.now() } },
        }),
      ),
    [],
  )
  const markRead = useCallback(
    (unit: string) => set((st) => touch({ ...st, read: { ...st.read, [unit]: Date.now() } })),
    [],
  )
  const saveNote = useCallback(
    (key: string, text: string) => set((st) => ({ ...st, notes: { ...st.notes, [key]: text } })),
    [],
  )
  const setLang = useCallback((lang: Lang) => set((st) => ({ ...st, lang })), [])
  const markReviewed = useCallback(
    (id: string) =>
      set((st) =>
        st.solved[id]
          ? touch({
              ...st,
              solved: {
                ...st.solved,
                [id]: { ...st.solved[id], reviewedAt: Date.now(), reviews: st.solved[id].reviews + 1 },
              },
            })
          : st,
      ),
    [],
  )
  const toggleExt = useCallback(
    (key: string) =>
      set((st) => {
        const ext = { ...st.ext }
        if (ext[key]) delete ext[key]
        else ext[key] = Date.now()
        return touch({ ...st, ext })
      }),
    [],
  )
  const reset = useCallback(() => set(empty), [])

  const api = useMemo<Api>(() => {
    const unitProgress = (id: string) => {
      const u = units.find((x) => x.id === id)
      const total = u?.problems.length ?? 0
      const solved = u?.problems.filter((p) => s.solved[p.id]).length ?? 0
      const q = s.quiz[id]
      return { solved, total, quiz: !!q && q.score / q.total >= 0.7, read: !!s.read[id] }
    }
    const isUnitDone = (id: string) => {
      const p = unitProgress(id)
      return p.total > 0 && p.solved >= Math.ceil(p.total * 0.6) && p.quiz
    }
    const unitStatus = (id: string): UnitStatus => {
      if (isUnitDone(id)) return 'done'
      const u = units.find((x) => x.id === id)
      const p = unitProgress(id)
      if (p.solved > 0 || p.read || s.quiz[id]) return 'started'
      return (u?.prereqs ?? []).every(isUnitDone) ? 'ready' : 'locked'
    }
    const dueReviews = (all: ProblemRef[]) =>
      all.filter(({ problem }) => {
        const v = s.solved[problem.id]
        if (!v) return false
        const gap = REVIEW_DAYS[Math.min(v.reviews, REVIEW_DAYS.length - 1)] * 864e5
        return Date.now() - (v.reviewedAt ?? v.at) >= gap
      })
    let streak = 0
    const d = new Date()
    const has = new Set(s.days)
    if (!has.has(today())) d.setDate(d.getDate() - 1)
    while (has.has(d.toISOString().slice(0, 10))) {
      streak++
      d.setDate(d.getDate() - 1)
    }
    return {
      ...s,
      markSolved,
      markAttempt,
      saveCode,
      saveQuiz,
      markRead,
      saveNote,
      setLang,
      toggleExt,
      markReviewed,
      unitProgress,
      unitStatus,
      isUnitDone,
      dueReviews,
      streak,
      reset,
    }
  }, [s, markSolved, markAttempt, saveCode, saveQuiz, markRead, saveNote, setLang, toggleExt, markReviewed, reset])

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}
