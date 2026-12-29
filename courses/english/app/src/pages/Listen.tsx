import { useEffect, useRef, useState } from 'react'
import { LISTEN, TOOLS } from '../content/resources'
import { VIDEOS } from '../content/shadowing'
import Resources from '../components/Resources'
import VideoStudio, { useTranscript } from '../components/VideoStudio'
import { loadYouTube, videoId, type YTPlayer } from '../lib/embeds'
import { compare } from '../lib/speech'
import { useStore, useStudyTimer } from '../lib/store'

const METHOD = [
  {
    title: 'Extensive: lots of easy listening',
    body: 'Podcasts and videos you understand 80-90% of, every day, while walking or cooking. This builds speed and familiarity with natural speech.',
  },
  {
    title: 'Intensive: one short clip, deeply',
    body: 'One or two minutes: listen, read the transcript, look up the blocking words, listen again until you hear every word. Then shadow it.',
  },
  {
    title: 'Dictation finds what you do not hear',
    body: 'Write down one line at a time. The words you miss are usually weak forms (to, of, can, have) and linked sounds (“gonna”, “wanna”, “didja”).',
  },
  {
    title: 'Same speaker for a while',
    body: 'One podcast host or one YouTuber for a few weeks: their voice, speed and favourite phrases become easy, and you can move to the next.',
  },
]

export default function Listen() {
  useStudyTimer('listen')
  const { state } = useStore()
  const [tab, setTab] = useState<'study' | 'dictation' | 'resources'>('study')
  const [url, setUrl] = useState('')
  const [id, setId] = useState<string | null>(null)
  return (
    <div>
      <h1>Listening</h1>
      <p className="lead">
        Extensive listening for quantity, intensive listening and dictation for the sounds you still miss.
      </p>
      <div className="tabs">
        <button className={tab === 'study' ? 'on' : ''} onClick={() => setTab('study')}>
          Study a video
        </button>
        <button className={tab === 'dictation' ? 'on' : ''} onClick={() => setTab('dictation')}>
          Dictation
        </button>
        <button className={tab === 'resources' ? 'on' : ''} onClick={() => setTab('resources')}>
          Podcasts and channels
        </button>
      </div>
      {tab === 'study' && (
        <div className="stack" style={{ gap: 16 }}>
          <div className="grid">
            {METHOD.map((m) => (
              <div key={m.title} className="card">
                <h3>{m.title}</h3>
                <p className="muted" style={{ margin: 0 }}>
                  {m.body}
                </p>
              </div>
            ))}
          </div>
          <div className="row">
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste a YouTube link"
              style={{ flex: 1, minWidth: 240 }}
              onKeyDown={(e) => e.key === 'Enter' && setId(videoId(url))}
            />
            <button className="primary" onClick={() => setId(videoId(url))}>
              Open
            </button>
            <span className="muted">or</span>
            <select value={id ?? ''} onChange={(e) => setId(e.target.value || null)}>
              <option value="">Pick a video with transcript</option>
              {VIDEOS.map((v) => (
                <option key={v.yt} value={v.yt}>
                  {v.level} · {v.title}
                </option>
              ))}
            </select>
          </div>
          {url && !videoId(url) && <small className="error">That does not look like a YouTube link.</small>}
          {id && <VideoStudio key={id} id={id} />}
        </div>
      )}
      {tab === 'dictation' && <Dictation />}
      {tab === 'resources' && (
        <div className="stack">
          <Resources items={LISTEN} level={state.level} />
          <h2>Tools</h2>
          <Resources items={TOOLS} />
        </div>
      )}
    </div>
  )
}

function Dictation() {
  const { state } = useStore()
  const [vid, setVid] = useState(() => VIDEOS.find((v) => v.level === state.level)?.yt ?? VIDEOS[0].yt)
  const { lines } = useTranscript(vid)
  const [i, setI] = useState(0)
  const [typed, setTyped] = useState('')
  const [checked, setChecked] = useState(false)
  const [scores, setScores] = useState<number[]>([])
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<YTPlayer | null>(null)
  const stopAt = useRef<number | null>(null)

  useEffect(() => {
    let p: YTPlayer | null = null
    loadYouTube().then((YT) => {
      if (!host.current) return
      const el = document.createElement('div')
      host.current.replaceChildren(el)
      p = new YT.Player(el, { videoId: vid, playerVars: { rel: 0, controls: 0, playsinline: 1 } })
      player.current = p
    })
    setI(0)
    setTyped('')
    setChecked(false)
    setScores([])
    return () => p?.destroy()
  }, [vid])

  useEffect(() => {
    const t = setInterval(() => {
      const p = player.current
      if (stopAt.current !== null && p?.getCurrentTime && p.getCurrentTime() >= stopAt.current) {
        p.pauseVideo()
        stopAt.current = null
      }
    }, 80)
    return () => clearInterval(t)
  }, [])

  const line = lines?.[i]
  const play = (rate = 1) => {
    if (!line || !player.current) return
    player.current.setPlaybackRate(rate)
    player.current.seekTo(line[0], true)
    stopAt.current = line[1] + 0.1
    player.current.playVideo()
  }
  const result = checked && line ? compare(line[2], typed) : null
  const check = () => {
    setChecked(true)
    if (line) setScores((s) => [...s, compare(line[2], typed).score])
  }
  const next = () => {
    setI((x) => Math.min((lines?.length ?? 1) - 1, x + 1))
    setTyped('')
    setChecked(false)
  }
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null

  return (
    <div className="stack" style={{ gap: 14 }}>
      <p className="sub">
        Listen to one line, type what you hear, check. Replay as often as you need; try 0.75× for fast speakers.
      </p>
      <div className="row">
        <select value={vid} onChange={(e) => setVid(e.target.value)}>
          {VIDEOS.map((v) => (
            <option key={v.yt} value={v.yt}>
              {v.level} · {v.title}
            </option>
          ))}
        </select>
        {lines && (
          <small>
            Line {i + 1} of {lines.length}
          </small>
        )}
        {avg !== null && (
          <span className="tag lvl">
            Average {avg}% over {scores.length} lines
          </span>
        )}
      </div>
      <div className="grid wide" style={{ alignItems: 'start' }}>
        <div className="player" ref={host} />
        <div className="card stack">
          <div className="row">
            <button className="primary" onClick={() => play(1)} disabled={!line}>
              ▶ Play line
            </button>
            <button onClick={() => play(0.75)} disabled={!line}>
              0.75×
            </button>
            <button className="ghost" onClick={() => setI(Math.max(0, i - 1))}>
              ← Back
            </button>
            <button className="ghost" onClick={next}>
              Skip →
            </button>
          </div>
          <textarea
            rows={3}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder="Type what you hear…"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                if (checked) next()
                else check()
              }
            }}
          />
          <div className="row">
            <button className="primary" onClick={checked ? next : check} disabled={!line}>
              {checked ? 'Next line' : 'Check'}
            </button>
            <small>Enter = check, Enter again = next line</small>
          </div>
          {result && (
            <div>
              <p className="diff" style={{ fontSize: '1.05rem' }}>
                {result.words.map((w, k) => (
                  <span key={k}>
                    <span className={w.ok ? 'ok' : 'miss'}>{w.w}</span>{' '}
                  </span>
                ))}
              </p>
              <small>
                {result.score}% correct. Red words are the ones you did not catch: replay and listen for them.
              </small>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
