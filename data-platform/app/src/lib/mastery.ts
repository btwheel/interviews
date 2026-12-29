import type { RoadmapNode } from '../types'
import { lessonProgress, type ProgressState } from '../store/progress'
import { nodeById } from '../content/roadmap'

export type NodeStatus = 'completed' | 'review' | 'in-progress' | 'available' | 'locked'

export const threshold = (n: RoadmapNode) => (n.priority === 'P2' || n.priority === 'P3' ? 70 : 80)

export const bestScore = (s: ProgressState, id: string) =>
  lessonProgress(s, id).attempts.reduce((m, a) => Math.max(m, a.score), 0)

export const quizPassed = (s: ProgressState, n: RoadmapNode) => bestScore(s, n.id) >= threshold(n)

export const TASK_MIN = 60

export function isCompleted(s: ProgressState, n: RoadmapNode) {
  const p = lessonProgress(s, n.id)
  return p.read && quizPassed(s, n) && p.taskDone
}

export function nodeStatus(s: ProgressState, n: RoadmapNode): NodeStatus {
  const p = lessonProgress(s, n.id)
  const openRevision = s.revision.some((r) => r.lessonId === n.id && !r.done)
  if (isCompleted(s, n)) return openRevision ? 'review' : 'completed'
  if (openRevision || (p.attempts.length > 0 && !quizPassed(s, n))) return 'review'
  if (p.read || p.attempts.length > 0 || p.taskEvidence) return 'in-progress'
  const prereqsDone = n.prereqs.every((id) => nodeById[id] && isCompleted(s, nodeById[id]))
  return prereqsDone ? 'available' : 'locked'
}

export const statusLabel: Record<NodeStatus, string> = {
  completed: 'Completed',
  review: 'Needs review',
  'in-progress': 'In progress',
  available: 'Available',
  locked: 'Locked',
}

export function masteryPercent(s: ProgressState, nodes: RoadmapNode[]) {
  if (nodes.length === 0) return 0
  let total = 0
  for (const n of nodes) {
    const p = lessonProgress(s, n.id)
    total += (p.read ? 1 : 0) + Math.min(bestScore(s, n.id) / threshold(n), 1) * 2 + (p.taskDone ? 1 : 0)
  }
  return Math.round((total / (nodes.length * 4)) * 100)
}
