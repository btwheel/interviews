import { useState } from 'react'
import type { MediaItem } from '../types'
import { Icon } from './Icons'

const youtubeId = (url: string) => /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/.exec(url)?.[1]

const kindLabel: Record<MediaItem['kind'], { label: string; icon: string }> = {
  video: { label: 'Video', icon: 'stream' },
  interactive: { label: 'Try it', icon: 'cache' },
  animation: { label: 'Animation', icon: 'stream' },
  article: { label: 'Article', icon: 'file' },
  docs: { label: 'Docs', icon: 'lessons' },
  course: { label: 'Course', icon: 'labs' },
}

export function Video({ item }: { item: MediaItem }) {
  const id = youtubeId(item.url)!
  const [playing, setPlaying] = useState(false)
  return (
    <article className="video-card">
      <div className="video-frame">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&cc_load_policy=1`}
            title={item.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button className="video-poster" onClick={() => setPlaying(true)} aria-label={`Play ${item.title}`}>
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
            <span className="play"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden><path d="M8 5v14l11-7z" fill="currentColor" /></svg></span>
            {item.minutes && <span className="video-len">{item.minutes} min</span>}
          </button>
        )}
      </div>
      <div className="video-meta">
        <span className={`lvl lvl-${item.level}`}>{item.level === 'start' ? 'Start here' : 'Go deeper'}</span>
        <h3>{item.title}</h3>
        <p>{item.why}</p>
        <a href={item.url} target="_blank" rel="noreferrer" className="muted small">{item.source} on YouTube ↗</a>
      </div>
    </article>
  )
}

export function Media({ items }: { items: MediaItem[] }) {
  const videos = items.filter((i) => youtubeId(i.url))
  const rest = items.filter((i) => !youtubeId(i.url))
  return (
    <section className="vis" id="watch-and-explore">
      <h2 className="vis-title"><span className="vis-ico"><Icon name="stream" /></span>Watch and explore</h2>
      <p className="vis-sub">See it work before you read the details. Turn on captions (CC) if the speaker is fast.</p>
      {videos.length > 0 && <div className="video-grid">{videos.map((v) => <Video key={v.url} item={v} />)}</div>}
      {rest.length > 0 && (
        <div className="res-grid">
          {rest.map((r) => (
            <a key={r.url} className={`res-card res-${r.kind}`} href={r.url} target="_blank" rel="noreferrer">
              <span className="res-ico"><Icon name={kindLabel[r.kind].icon} size={20} /></span>
              <span className="res-body">
                <span className="res-kind">{kindLabel[r.kind].label} · {r.source}</span>
                <strong>{r.title}</strong>
                <span>{r.why}</span>
              </span>
              <span className="res-go" aria-hidden>↗</span>
            </a>
          ))}
        </div>
      )}
    </section>
  )
}
