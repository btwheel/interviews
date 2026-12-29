import type { RoadmapNode } from '../types'

export const tracks: { id: RoadmapNode['track']; label: string }[] = [
  { id: 'data', label: 'Data and databases' },
  { id: 'streaming', label: 'Streaming and events' },
  { id: 'platform', label: 'Platform operations' },
  { id: 'ai', label: 'AI data platform' },
  { id: 'coding', label: 'Coding and Java' },
  { id: 'design', label: 'Design and interview' },
]
