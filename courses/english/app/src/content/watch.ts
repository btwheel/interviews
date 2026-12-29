import type { Level } from './syllabus'
import data from './watch.json'

export interface LibraryVideo {
  id: string
  title: string
  views: number
  duration: number
}

export interface Channel {
  handle: string
  name: string
  levels: Level[]
  kind: 'cartoon' | 'learner video' | 'youtube'
  accent: string
  why: string
  videos: LibraryVideo[]
}

// Built by scripts/watch_library.py: each channel's most viewed videos that allow embedding.
export const CHANNELS = data as Channel[]

export const videoById: Record<string, { video: LibraryVideo; channel: Channel }> = Object.fromEntries(
  CHANNELS.flatMap((channel) => channel.videos.map((video) => [video.id, { video, channel }])),
)

export const KIND_LABEL: Record<Channel['kind'], string> = {
  cartoon: 'Cartoons',
  'learner video': 'Made for learners',
  youtube: 'Talks and explainers',
}

export const duration = (s: number) =>
  s >= 3600
    ? `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
    : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
export const views = (n: number) =>
  n >= 1e9
    ? `${(n / 1e9).toFixed(1)}B`
    : n >= 1e6
      ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M`
      : n >= 1e3
        ? `${Math.round(n / 1e3)}K`
        : String(n)
export const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`
