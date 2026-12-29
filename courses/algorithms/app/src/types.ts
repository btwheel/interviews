export type Difficulty = 'easy' | 'medium' | 'hard'
export type Lang = 'js' | 'ts' | 'py'

export type ValueType =
  | 'number'
  | 'string'
  | 'boolean'
  | 'number[]'
  | 'string[]'
  | 'boolean[]'
  | 'number[][]'
  | 'string[][]'
  | 'ListNode'
  | 'TreeNode'
  | 'ListNode[]'
  | 'any'

export type Compare = 'exact' | 'unordered' | 'unordered-deep' | 'float' | 'custom'

export type Site = 'LeetCode' | 'HackerRank' | 'Codewars' | 'CSES' | 'GeeksforGeeks' | 'Classic'

export type ListTag = 'blind75' | 'neetcode150' | 'grind75' | 'top150' | 'hackerrank-kit'

export interface TestCase {
  args: unknown[]
  expected: unknown
  note?: string
}

export interface Problem {
  id: string
  title: string
  difficulty: Difficulty
  pattern: string
  source: { site: Site; slug?: string; url?: string }
  lists?: ListTag[]
  statement: string
  kind?: 'function' | 'class'
  fn: string
  params: { name: string; type: ValueType }[]
  returns: ValueType
  methods?: { name: string; params: { name: string; type: ValueType }[]; returns: ValueType | 'void' }[]
  compare?: Compare
  checker?: string
  inPlace?: number
  tests: TestCase[]
  hints: string[]
  solution: { js: string; py: string }
  explanation: string
  complexity: { time: string; space: string }
}

export interface Term {
  term: string
  tr: string
  meaning: string
}

export interface Resource {
  kind: 'video' | 'article' | 'interactive' | 'course' | 'book' | 'docs'
  title: string
  url: string
  source: string
  why: string
  minutes?: number
}

export interface Practice {
  site: Site
  title: string
  slug?: string
  url?: string
  difficulty: Difficulty
  lists?: ListTag[]
}

export interface QuizItem {
  q: string
  options: string[]
  answer: number
  explain: string
}

export interface Unit {
  id: string
  title: string
  phase: number
  icon: string
  prereqs: string[]
  summary: string
  why: string
  outcomes: string[]
  signals: string[]
  terms: Term[]
  template: { title: string; js: string; py: string }
  complexity: { op: string; time: string; space: string }[]
  resources: Resource[]
  problems: Problem[]
  practice: Practice[]
  quiz: QuizItem[]
}

export interface UnitWithLesson extends Unit {
  lesson: string
}
