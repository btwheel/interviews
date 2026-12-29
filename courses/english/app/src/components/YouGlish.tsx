import { useEffect, useId, useRef, useState } from 'react'
import { loadYouGlish, type YGWidget } from '../lib/embeds'
import { useStore } from '../lib/store'
import { youglishUrl } from '../lib/dict'

const ACCENTS = [
  ['us', 'US'],
  ['uk', 'UK'],
  ['aus', 'AU'],
] as const

// YouGlish has no "start at clip N" call, so resuming means stepping next() from clip 1 to the stored position + 1.
export default function YouGlish({ query }: { query: string }) {
  const { state, update } = useStore()
  const id = 'yg' + useId().replace(/:/g, '')
  const widget = useRef<YGWidget | null>(null)
  const skipping = useRef(0)
  const current = useRef(query)
  const [accent, setAccent] = useState<string>(() => localStorage.getItem('yg-accent') ?? 'us')
  const [info, setInfo] = useState<{ track: number; total: number } | null>(null)
  const [failed, setFailed] = useState('')
  const key = `${accent}:${query.toLowerCase()}`
  const saved = state.ygPos[key] ?? 0

  current.current = query
  const keyRef = useRef(key)
  keyRef.current = key
  const savedRef = useRef(saved)
  savedRef.current = saved

  useEffect(() => {
    let live = true
    loadYouGlish()
      .then((YG) => {
        if (!live || widget.current) return
        widget.current = new YG.Widget(id, {
          width: 640,
          components: 92,
          autoStart: 1,
          events: {
            onFetchDone: (e: { totalResult: number }) => {
              setInfo({ track: 1, total: e.totalResult })
              if (!e.totalResult) return
              const n = Math.min(savedRef.current, e.totalResult - 1)
              skipping.current = n
              const step = () => {
                if (skipping.current <= 0) return
                skipping.current--
                widget.current?.next()
                setTimeout(step, 350)
              }
              setTimeout(step, 600)
            },
            onVideoChange: (e: { trackNumber: number }) => {
              setInfo((i) => (i ? { ...i, track: e.trackNumber } : i))
              if (skipping.current > 0) return
              const k = keyRef.current
              update((s) =>
                e.trackNumber > (s.ygPos[k] ?? 0) ? { ...s, ygPos: { ...s.ygPos, [k]: e.trackNumber } } : s,
              )
            },
            onError: () => setFailed('YouGlish could not load this word.'),
          },
        })
        widget.current.fetch(current.current, 'english', accent)
      })
      .catch(() => setFailed('YouGlish could not be reached.'))
    return () => {
      live = false
    }
    // The widget is created once; later queries go through fetch() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    setInfo(null)
    widget.current?.fetch(query, 'english', accent)
  }, [query, accent])

  const changeAccent = (a: string) => {
    localStorage.setItem('yg-accent', a)
    setAccent(a)
  }
  const restart = () => {
    update((s) => ({ ...s, ygPos: { ...s.ygPos, [key]: 0 } }))
    savedRef.current = 0
    widget.current?.fetch(query, 'english', accent)
  }

  return (
    <div className="stack">
      <div className="row">
        <div className="seg">
          {ACCENTS.map(([a, label]) => (
            <button key={a} className={accent === a ? 'on' : ''} onClick={() => changeAccent(a)}>
              {label}
            </button>
          ))}
        </div>
        <button className="small" onClick={() => widget.current?.previous()}>
          ← Previous clip
        </button>
        <button className="small" onClick={() => widget.current?.replay()}>
          Replay
        </button>
        <button className="small primary" onClick={() => widget.current?.next()}>
          Next clip →
        </button>
        <span className="spacer" />
        {info && (
          <small>
            Clip {info.track} of {info.total.toLocaleString()}
            {saved > 0 && ` · you reached ${saved}`}
          </small>
        )}
        {saved > 0 && (
          <button className="ghost small" onClick={restart}>
            Start from clip 1
          </button>
        )}
      </div>
      <div id={id} />
      {failed && (
        <p className="error">
          {failed}{' '}
          <a href={youglishUrl(query, accent)} target="_blank" rel="noreferrer">
            Open on youglish.com
          </a>
        </p>
      )}
    </div>
  )
}
