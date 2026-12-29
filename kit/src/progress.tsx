import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { track } from './track'

export interface Progress {
  read: string[]
  known: string[]
  drafts: Record<string, string>
  checks: Record<string, number[]>
  sims: Record<string, number>
  said: Record<string, number>
  last?: string
}

const key = `interviews:${track.slug}`
const empty: Progress = { read: [], known: [], drafts: {}, checks: {}, sims: {}, said: {} }

const load = (): Progress => {
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(key) ?? '{}') }
  } catch {
    return empty
  }
}

const Context = createContext<[Progress, (change: (p: Progress) => Partial<Progress>) => void] | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(load)
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state))
  }, [state])
  return <Context value={[state, (change) => setState((p) => ({ ...p, ...change(p) }))]}>{children}</Context>
}

export function useProgress() {
  const value = useContext(Context)
  if (!value) throw new Error('useProgress needs ProgressProvider')
  return value
}

export const toggle = <T,>(list: T[], item: T) =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
