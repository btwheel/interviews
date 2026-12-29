export interface Link {
  title: string
  url: string
  source: string
}

export interface Keyword {
  term: string
  meaning: string
  say: string
}

export interface Category {
  id: string
  icon: string
  title: { en: string } & Partial<Record<string, string>>
  terms: string[]
}

export type Level = 'junior' | 'mid' | 'senior'

export interface Question {
  q: string
  level: Level
  listening: string
  answer: string
  followups: string[]
  redflags: string[]
}

export interface AiTask {
  scenario: string
  context: string[]
  weak: string
  strong: string
  why: string[]
  checks: string[]
  verify: string[]
  human: string[]
}

export interface ModuleData {
  id: string
  summary: string
  signal: string
  minutes: number
  depth: { cold: string[]; explain: string[]; lookup: string[] }
  deepen: { topic: string; why: string; url: string; source: string }[]
  keywords: Keyword[]
  ai: AiTask
  find: { need: string; how: string; url: string; source: string }[]
  questions: Question[]
  resources: (Link & { kind: 'docs' | 'article' | 'video' | 'course' | 'book' | 'repo'; why: string })[]
}

export interface ModuleRef {
  id: string
  title: string
  phase: number
  prereqs: string[]
}

export interface MarketRow {
  k: string
  ads: number
  pct: number
  companies: number
  means: string
  modules: string[]
}

export interface Market {
  collected: string
  ads: number
  companies: number
  names: string[]
  note: string
  rows: MarketRow[]
  quotes: { text: string; role: string; company: string; url: string }[]
}

export interface Round {
  name: string
  tests: string
  prepare: string
  ai: string
  modules: string[]
}

export interface Recipe {
  id: string
  title: string
  when: string
  youDecide: string
  steps: { title: string; detail: string }[]
  prompt: string
  proof: string[]
  traps: string[]
  skill?: string
}

export interface Skill {
  name: string
  repo: string
  url: string
  use: string
}

export interface Track {
  slug: string
  title: string
  role: string
  tagline: string
  intro: string
  accent: { light: string; dark: string }
  phases: { n: number; title: string; note: string }[]
  modules: ModuleRef[]
  rounds: Round[]
  market?: Market
  method: { step: string; you: string; ai: string; evidence: string }[]
  recipes: Recipe[]
  skills: Skill[]
  repos: Skill[]
  sources: (Link & { used: string })[]
}

export interface Module extends ModuleRef, Omit<ModuleData, 'id'> {
  lesson: string
  englishOnly: boolean
  visual?: Visual
  levels?: Levels
}

export interface LevelLayer {
  bar: string
  know: string[]
  task: string
  strong: string
  trap: string
}
export type Levels = Record<Level, LevelLayer> & { questions: Question[] }

export interface Sector {
  id: string
  title: string
  summary: string
  different: { what: string; code: string }[]
  rules: { name: string; region: string; changes: string; url: string; source: string }[]
  keywords: Keyword[]
  modules: { id: string; twist: string }[]
  scenarios: { level: Level; prompt: string; strong: string; followups: string[] }[]
  design: { prompt: string; requirements: string[]; decisions: string[]; failures: string[]; tradeoffs: string[] }
  ai: { allowed: string[]; never: string[]; prompt: string; verify: string[] }
  questions: Question[]
  resources: (Link & { why: string })[]
}

export interface Visual {
  oneLine: string
  know: string[]
  learn: string[]
  why: { problem: string; fix: string; useWhen: string[] }
  flow: { title: string; steps: { label: string; note: string; icon: string }[] }
  remember: string
  cheat: { q: string; a: string }[]
  media: {
    kind: 'video' | 'interactive' | 'animation'
    title: string
    url: string
    source: string
    why: string
    minutes?: number
    level: 'start' | 'deeper'
  }[]
}

export type SimKind = 'review' | 'debug' | 'performance' | 'incident' | 'algorithm' | 'ai-review' | 'design'
export type Severity = 'blocker' | 'major' | 'minor'

export interface SimIssue {
  file: string
  lines: [number, number]
  severity: Severity
  title: string
  why: string
  fix: string
}
export interface SimTest {
  name: string
  code: string
}

export type SimStep =
  | { type: 'find'; say: string; issues: SimIssue[]; clean?: { file: string; lines: [number, number]; why: string }[] }
  | { type: 'choose'; say: string; options: { text: string; verdict: 'best' | 'ok' | 'bad'; why: string }[] }
  | {
      type: 'fix'
      say: string
      file: string
      exports: string[]
      starter: string
      solution: string
      tests: SimTest[]
      hints: string[]
      note: string
    }
  | { type: 'answer'; say: string; points: string[]; model: string }

export interface Sim {
  id: string
  kind: SimKind
  title: string
  level: Question['level']
  minutes: number
  from: string
  brief: string
  modules: string[]
  files: { path: string; lang: string; code: string; before?: string }[]
  signals?: { name: string; unit: string; points: number[]; mark?: number; note: string }[]
  logs?: string
  steps: SimStep[]
  debrief: { strong: string; weak: string }
}
