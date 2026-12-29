import { useCallback, useEffect, useRef, useState } from 'react'
import { loadYouTube, type YTPlayer } from '../lib/embeds'
import { Tappable } from './WordPopup'
import { hosted } from '../../../../../tutor/hosted'
import { canRecognize, compare, listen, record } from '../lib/speech'

export type Line = [number, number, string]

export function useTranscript(id: string | null) {
  const [lines, setLines] = useState<Line[] | null>(null)
  const [auto, setAuto] = useState(false)
  useEffect(() => {
    setLines(null)
    if (!id) return
    if (hosted) return setLines([])
    fetch(`/api/english/transcript?id=${id}`, { headers: { 'x-english': '1' } })
      .then((r) => (r.ok ? r.json() : { lines: [], auto: false }))
      .then((d: { lines: Line[]; auto: boolean }) => {
        setLines(d.lines)
        setAuto(d.auto)
      })
      .catch(() => setLines([]))
  }, [id])
  return { lines, auto }
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const RATES = [0.5, 0.75, 0.9, 1, 1.25]

export default function VideoStudio({
  id,
  mode = 'listen',
  onRound,
}: {
  id: string
  mode?: 'listen' | 'shadow'
  onRound?: () => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const player = useRef<YTPlayer | null>(null)
  const { lines, auto } = useTranscript(id)
  const [now, setNow] = useState(0)
  const [rate, setRate] = useState(1)
  const [loop, setLoop] = useState<number | null>(null)
  const [hide, setHide] = useState(false)
  const [pauseEach, setPauseEach] = useState(false)
  const [follow, setFollow] = useState(true)
  const lastPaused = useRef(-1)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let p: YTPlayer | null = null
    loadYouTube().then((YT) => {
      if (!host.current) return
      const el = document.createElement('div')
      host.current.replaceChildren(el)
      p = new YT.Player(el, {
        videoId: id,
        playerVars: { rel: 0, modestbranding: 1, cc_load_policy: 0, playsinline: 1 },
      })
      player.current = p
    })
    return () => {
      p?.destroy()
      player.current = null
    }
  }, [id])

  const cur = lines ? lines.findIndex((l, i) => now >= l[0] && (i === lines.length - 1 || now < lines[i + 1][0])) : -1

  useEffect(() => {
    const t = setInterval(() => {
      const p = player.current
      if (!p?.getCurrentTime) return
      const time = p.getCurrentTime()
      setNow(time)
      if (loop !== null && lines?.[loop] && time >= lines[loop][1] + 0.15) p.seekTo(lines[loop][0], true)
      if (pauseEach && loop === null && lines && p.getPlayerState() === 1) {
        const i = lines.findIndex((l) => time >= l[1] - 0.05 && time < l[1] + 0.4)
        if (i >= 0 && i !== lastPaused.current) {
          lastPaused.current = i
          p.pauseVideo()
        }
      }
    }, 120)
    return () => clearInterval(t)
  }, [loop, lines, pauseEach])

  useEffect(() => {
    if (!follow || cur < 0) return
    box.current
      ?.querySelector<HTMLElement>(`[data-i="${cur}"]`)
      ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [cur, follow])

  const seek = useCallback(
    (i: number) => {
      if (!lines?.[i]) return
      lastPaused.current = i - 1
      player.current?.seekTo(lines[i][0], true)
      player.current?.playVideo()
    },
    [lines],
  )

  const setSpeed = (r: number) => {
    setRate(r)
    player.current?.setPlaybackRate(r)
  }

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return
      const p = player.current
      if (!p || !lines) return
      if (e.key === 'ArrowLeft') seek(Math.max(0, cur - 1))
      else if (e.key === 'ArrowRight') seek(Math.min(lines.length - 1, cur + 1))
      else if (e.key === 'r') seek(cur)
      else if (e.key === ' ' && (e.target as HTMLElement).tagName !== 'BUTTON') {
        e.preventDefault()
        if (p.getPlayerState() === 1) p.pauseVideo()
        else p.playVideo()
      } else return
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [cur, lines, seek])

  return (
    <div className="stack">
      <div className="grid wide" style={{ alignItems: 'start' }}>
        <div className="stack">
          <div className="player" ref={host} />
          <div className="row">
            <span className="muted">Speed</span>
            <div className="seg">
              {RATES.map((r) => (
                <button key={r} className={rate === r ? 'on' : ''} onClick={() => setSpeed(r)}>
                  {r}×
                </button>
              ))}
            </div>
          </div>
          <div className="row">
            <button className="small" onClick={() => seek(Math.max(0, cur - 1))}>
              ← Line
            </button>
            <button className="small" onClick={() => seek(cur)}>
              Repeat line
            </button>
            <button className="small" onClick={() => seek(cur + 1)}>
              Line →
            </button>
            <button
              className={`small ${loop !== null ? 'on' : ''}`}
              onClick={() => setLoop(loop === null ? Math.max(cur, 0) : null)}
              disabled={!lines?.length}
            >
              {loop !== null ? 'Looping line ✓' : 'Loop this line'}
            </button>
          </div>
          <div className="row">
            <button
              className={`small ${pauseEach ? 'on' : ''}`}
              onClick={() => setPauseEach(!pauseEach)}
              disabled={!lines?.length}
            >
              Pause after each line
            </button>
            <button className={`small ${hide ? 'on' : ''}`} onClick={() => setHide(!hide)} disabled={!lines?.length}>
              {mode === 'shadow' ? 'Blind shadowing' : 'Hide transcript'}
            </button>
            <button className={`small ${follow ? 'on' : ''}`} onClick={() => setFollow(!follow)}>
              Follow
            </button>
          </div>
          <small>Keys: ← → previous/next line, R repeat, Space play/pause. Tap any word for its meaning.</small>
          {mode === 'shadow' && lines && cur >= 0 && <LineCheck text={lines[cur][2]} onDone={onRound} />}
        </div>
        <div className="card" style={{ padding: 8 }}>
          {lines === null ? (
            <p className="muted" style={{ padding: 10 }}>
              Loading transcript… The first time a video opens this can take up to a minute.
            </p>
          ) : lines.length === 0 ? (
            <p className="muted" style={{ padding: 10 }}>
              No transcript for this video yet. Turn on YouTube captions (CC) in the player
              {hosted ? (
                '.'
              ) : (
                <>
                  , or run <code>scripts/shadow_transcripts.py</code>.
                </>
              )}
            </p>
          ) : (
            <>
              {auto && (
                <small style={{ display: 'block', padding: '4px 10px' }}>
                  Automatic captions: a few words may be wrong.
                </small>
              )}
              <div ref={box} className={`transcript${hide ? ' blur' : ''}`}>
                {lines.map((l, i) => (
                  <p
                    key={i}
                    data-i={i}
                    className={i === cur ? 'cur' : ''}
                    onClick={(e) => !(e.target as HTMLElement).classList.contains('w') && seek(i)}
                  >
                    <time onClick={() => seek(i)}>{fmt(l[0])}</time>
                    <span className="text">
                      <Tappable text={l[2]} source={`video:${id}`} />
                    </span>
                  </p>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// Record one line and compare it with the transcript, by speech recognition and by ear.
export function LineCheck({ text, onDone }: { text: string; onDone?: () => void }) {
  const [heard, setHeard] = useState('')
  const [on, setOn] = useState(false)
  const [mine, setMine] = useState<string | null>(null)
  const [err, setErr] = useState('')
  const stopRec = useRef<null | (() => Promise<string>)>(null)
  const stopListen = useRef<null | (() => void)>(null)

  useEffect(() => {
    setHeard('')
    setMine(null)
  }, [text])

  const start = async () => {
    setErr('')
    setHeard('')
    setMine(null)
    try {
      stopRec.current = await record()
    } catch {
      setErr('Microphone access was blocked.')
      return
    }
    setOn(true)
    if (canRecognize)
      stopListen.current = listen({ onText: (t) => setHeard(t), onEnd: () => {}, onError: setErr, continuous: true })
  }
  const stop = async () => {
    setOn(false)
    stopListen.current?.()
    const url = await stopRec.current?.()
    if (url) setMine(url)
    onDone?.()
  }
  const result = heard ? compare(text, heard) : null
  return (
    <div className="card">
      <div className="row between">
        <b>Say this line</b>
        {on ? (
          <button className="accent small" onClick={stop}>
            ■ Stop
          </button>
        ) : (
          <button className="primary small" onClick={start}>
            ● Record
          </button>
        )}
      </div>
      <p className="diff" style={{ margin: '8px 0 0' }}>
        {result
          ? result.words.map((w, i) => (
              <span key={i}>
                <span className={w.ok ? 'ok' : 'miss'}>{w.w}</span>{' '}
              </span>
            ))
          : text}
      </p>
      {result && <small>{result.score}% of the words were recognised. Red words: say them again more clearly.</small>}
      {mine && (
        <div className="row" style={{ marginTop: 8 }}>
          <small>Your recording:</small>
          <audio src={mine} controls style={{ height: 32 }} />
        </div>
      )}
      {!canRecognize && <small>This browser has no speech recognition; you can still record and listen back.</small>}
      {err && <small className="error">{err}</small>}
    </div>
  )
}
