import type { Sim, SimIssue, SimStep } from './types'

type Text = string | string[]
type Spot = { file: string; at: string; span?: number }
type RawStep =
  | { type: 'find'; say: string; issues: (Omit<SimIssue, 'lines'> & Spot)[]; clean?: (Spot & { why: string })[] }
  | (Omit<Extract<SimStep, { type: 'fix' }>, 'starter' | 'solution'> & { starter: Text; solution: Text })
  | Extract<SimStep, { type: 'choose' | 'answer' }>
export type RawSim = Omit<Sim, 'files' | 'steps' | 'logs'> & {
  files: { path: string; lang: string; code: Text; before?: Text }[]
  steps: RawStep[]
  logs?: Text
}

const join = (t: Text) => (Array.isArray(t) ? t.join('\n') : t)

// Scenarios point at code by a unique piece of text, so an edit to the code cannot leave a stale line number behind.
export function readSim(raw: RawSim): Sim {
  const files = raw.files.map((f) => ({
    ...f,
    code: join(f.code),
    before: f.before === undefined ? undefined : join(f.before),
  }))
  const lines = ({ file, at, span = 1 }: Spot): [number, number] => {
    const rows = files.find((f) => f.path === file)?.code.split('\n') ?? []
    const hits = rows.flatMap((r, i) => (r.includes(at) ? [i + 1] : []))
    if (hits.length !== 1) throw new Error(`${raw.id}: "${at}" is on ${hits.length} lines of ${file}`)
    return [hits[0], hits[0] + span - 1]
  }
  return {
    ...raw,
    files,
    logs: raw.logs === undefined ? undefined : join(raw.logs),
    steps: raw.steps.map((s): SimStep =>
      s.type === 'find'
        ? {
            ...s,
            issues: s.issues.map((i) => ({ ...i, lines: lines(i) })),
            clean: s.clean?.map((c) => ({ ...c, lines: lines(c) })),
          }
        : s.type === 'fix'
          ? { ...s, starter: join(s.starter), solution: join(s.solution) }
          : s,
    ),
  }
}
