import { lessons } from '.'
import type { InterviewQuestion } from '../types'

export const areas: { id: string; label: string; nodes: string[] }[] = [
  { id: 'coding', label: 'Coding', nodes: ['coding-interview'] },
  { id: 'sql', label: 'SQL and PostgreSQL', nodes: ['sql-analytics', 'postgres-internals'] },
  { id: 'modeling', label: 'Data modeling and warehousing', nodes: ['data-modeling', 'processing-tradeoffs'] },
  { id: 'kafka', label: 'Kafka and delivery semantics', nodes: ['kafka-core', 'delivery-semantics'] },
  { id: 'cdc', label: 'Outbox and CDC', nodes: ['outbox-cdc'] },
  { id: 'streams', label: 'Stream processing', nodes: ['kafka-streams'] },
  { id: 'batch', label: 'Batch and orchestration', nodes: ['batch-orchestration'] },
  { id: 'distributed', label: 'Distributed systems and resilience', nodes: ['distributed-systems', 'redis-resilience', 'grpc-streaming'] },
  { id: 'platform', label: 'Kubernetes, CI/CD and operations', nodes: ['kubernetes', 'cicd', 'llm-gateway'] },
  { id: 'reliability', label: 'Observability and reliability', nodes: ['observability'] },
  { id: 'ai', label: 'AI data platform and security', nodes: ['ai-data-platform', 'security-governance'] },
  { id: 'design', label: 'System design and project discussion', nodes: ['system-design', 'project-story', 'java-reading', 'orientation', 'small-company-data'] },
]

export interface Item { q: InterviewQuestion; topic: string; lessonId: string; area: string }

export const allItems: Item[] = lessons.flatMap((l) => {
  const area = areas.find((a) => a.nodes.includes(l.node.id))?.id ?? 'design'
  return l.extras.interview.map((q) => ({ q, topic: l.node.title, lessonId: l.node.id, area }))
})

