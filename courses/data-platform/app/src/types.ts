export type Priority = 'P0' | 'P1' | 'P2' | 'P3'

export interface Tech {
  name: string
  category: string
  priority: Priority
  related: string[]
  problem: string
  details: string
  jobRelevance: string
  interview: string
  depth: string
}

export interface RoadmapNode {
  id: string
  title: string
  summary: string
  priority: Priority
  track: 'data' | 'streaming' | 'platform' | 'ai' | 'coding' | 'design'
  day: number
  effort: string
  prereqs: string[]
  objectives: string[]
  depth: string
  skip: string
  why: string
  labs: string[]
  challenges: string[]
  done: string
}

export interface QuizQuestion {
  id: string
  q: string
  options: string[]
  answer: number
  explain: string
  concept: string
}

export interface InterviewQuestion {
  id: string
  level: 'warm-up' | 'core' | 'deep'
  q: string
  keyPoints: string[]
  strongAnswer: string
  followUps: string[]
  mistakes: string[]
}

export interface PracticalTask {
  title: string
  steps: string[]
  evidence: string
}

export interface LessonExtras {
  quiz: QuizQuestion[]
  interview: InterviewQuestion[]
  task: PracticalTask
}

export interface LessonPrimer {
  oneLine: string
  know: string[]
  learn: string[]
  words: { word: string; meaning: string }[]
  tips: string[]
}

export interface LessonVisual {
  why: { problem: string; fix: string; useWhen: string[] }
  picture: { title: string; steps: { label: string; note: string; icon: string }[] }
  analogy: { title: string; text: string; icon: string }
  cheat: { q: string; a: string }[]
  remember: string
}

export interface MediaItem {
  kind: 'video' | 'interactive' | 'animation' | 'article' | 'docs' | 'course'
  title: string
  url: string
  source: string
  why: string
  minutes?: number
  level: 'start' | 'deeper'
}

export interface Lesson {
  node: RoadmapNode
  body: string
  extras: LessonExtras
  primer?: LessonPrimer
  visual?: LessonVisual
  media?: MediaItem[]
}

export interface TestCase {
  args: unknown[]
  expected: unknown
  note?: string
}

export interface Challenge {
  id: string
  title: string
  difficulty: 'easy' | 'medium' | 'hard'
  topic: string
  algorithm: string
  why: string
  statement: string
  fn: string
  starter: string
  examples: string
  edgeCases: string[]
  complexity: string
  hints: string[]
  tests: TestCase[]
  unordered?: boolean
  solution: string
  explanation: string
  alternatives: string
  roadmap: string
}

export interface SqlExercise {
  id: string
  title: string
  topic: string
  difficulty: 'easy' | 'medium' | 'hard'
  prompt: string
  hint: string
  solution: string
  ordered: boolean
  explanation: string
}

export interface ExternalExercise {
  site: string
  title: string
  url: string
  learn: string
  roadmap: string
}

export interface LabFile {
  path: string
  lang: string
  code: string
}

export interface Lab {
  id: string
  title: string
  roadmap: string
  objective: string
  why: string
  prerequisites: string[]
  starter: LabFile[]
  requirements: string[]
  steps: string[]
  expected: string
  tests: string[]
  done: string
  advanced: string
  solution: LabFile[]
  solutionNotes: string
}

export interface TicketStep {
  title: string
  prompt: string
  reference: string
}

export interface Ticket {
  id: string
  kind: 'ticket' | 'incident' | 'challenge'
  title: string
  label: string
  context: string
  requirements: string[]
  acceptance: string[]
  files: LabFile[]
  signals?: { name: string; unit: string; points: number[]; note: string }[]
  logs?: string
  steps: TicketStep[]
  review: string[]
  deploy: string[]
  monitoring: string[]
  roadmap: string[]
}

export interface GlossaryTerm {
  term: string
  tr: string
  definition: string
  example: string
  related: string[]
  question: string
  area: string
}

export interface ScoreSet {
  accuracy: number
  depth: number
  problemSolving: number
  tradeoffs: number
  judgment: number
  communication: number
}
