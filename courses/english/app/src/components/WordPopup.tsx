import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import Markdown from 'react-markdown'
import { cambridgeUrl, localEntry, onlineEntry, oxfordUrl, youglishUrl, type Online, type Word } from '../lib/dict'
import { speak } from '../lib/speech'
import { coachStream } from '../lib/coach'
import { useTutor } from './Tutor'
import { dayNumber, useStore } from '../lib/store'

interface Target {
  raw: string
  sentence: string
  source: string
  x: number
  y: number
}

const Ctx = createContext<(t: Target) => void>(() => {})
export const useWordPopup = () => useContext(Ctx)

export function WordProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<Target | null>(null)
  const open = useCallback((t: Target) => setTarget(t), [])
  return (
    <Ctx.Provider value={open}>
      {children}
      {target && <Popup key={target.raw + target.x + target.y} target={target} close={() => setTarget(null)} />}
    </Ctx.Provider>
  )
}

const clean = (raw: string) => raw.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '')

function Popup({ target, close }: { target: Target; close: () => void }) {
  const { state, update } = useStore()
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ left: target.x, top: target.y + 12 })
  const [local, setLocal] = useState<Word | null | undefined>(undefined)
  const [online, setOnline] = useState<Online | null>(null)
  const [offline, setOffline] = useState(false)
  const [ai, setAi] = useState('')
  const [aiBusy, setAiBusy] = useState(false)
  const [aiError, setAiError] = useState('')
  const word = clean(target.raw)
  const head = (local?.w ?? word).toLowerCase()
  const saved = state.saved.some((s) => s.word === head)
  const ws = state.words[head]

  useEffect(() => {
    localEntry(word).then((e) => setLocal(e ?? null))
  }, [word])
  useEffect(() => {
    if (local === undefined) return
    onlineEntry(local?.w ?? word.toLowerCase())
      .then(setOnline)
      .catch(() => setOffline(true))
  }, [local, word])

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const w = el.offsetWidth
    const h = el.offsetHeight
    const left = Math.max(12, Math.min(target.x - w / 2, innerWidth - w - 12))
    const below = target.y + 14
    const top = below + h > innerHeight - 12 ? Math.max(12, target.y - h - 24) : below
    setPos({ left, top })
  }, [target, local, online, ai])

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close()
    const down = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      if (!ref.current?.contains(t) && !t.classList.contains('w')) close()
    }
    addEventListener('keydown', key)
    addEventListener('mousedown', down)
    return () => {
      removeEventListener('keydown', key)
      removeEventListener('mousedown', down)
    }
  }, [close])

  const toggleSave = () =>
    update((s) => ({
      ...s,
      saved: saved
        ? s.saved.filter((x) => x.word !== head)
        : [{ word: head, sentence: target.sentence, source: target.source, date: Date.now() }, ...s.saved],
      words: saved || s.words[head] ? s.words : { ...s.words, [head]: { s: 'learning', box: 1, due: dayNumber() } },
    }))

  const tutor = useTutor()
  const askAi = async () => {
    setAi('')
    setAiError('')
    setAiBusy(true)
    try {
      await coachStream(
        { mode: 'explain', word: target.raw.replace(/[^\w'’-]+/g, ''), sentence: target.sentence },
        { text: (t) => setAi((a) => a + t) },
      )
    } catch (e) {
      setAiError((e as Error).message)
    }
    setAiBusy(false)
  }

  const audio = online?.audio
  return (
    <div ref={ref} className="pop" style={pos} role="dialog" aria-label={`Meaning of ${word}`}>
      <div className="row between">
        <span className="hw">{head}</span>
        <button className="ghost small" onClick={close} aria-label="Close">
          ✕
        </button>
      </div>
      <div className="row" style={{ gap: 6, marginBottom: 8 }}>
        {online?.phonetic && <span className="muted">{online.phonetic}</span>}
        <button className="small" onClick={() => (audio ? new Audio(audio).play() : speak(head, 0.9))}>
          ▶ Listen
        </button>
        {local && <span className="tag">#{local.rank.toLocaleString()}</span>}
        {local?.tags.includes('b') && <span className="tag">business</span>}
        {local?.tags.includes('a') && <span className="tag">academic</span>}
        {ws && <span className={`tag ${ws.s === 'known' ? 'good' : 'warn'}`}>{ws.s}</span>}
      </div>
      {local === undefined ? (
        <p className="muted">Looking up…</p>
      ) : (
        <>
          {(local?.tr || online?.tr) && <p className="tr">{local?.tr || online?.tr}</p>}
          {local?.tr && online?.tr && online.tr.toLowerCase() !== local.tr.toLowerCase() && (
            <small>Machine translation: {online.tr}</small>
          )}
          {local?.en && <p className="sense">{local.en}</p>}
          {local?.ex && (
            <p className="sense">
              <i>{local.ex}</i>
            </p>
          )}
          {online?.senses.slice(0, local?.en ? 2 : 4).map((s, i) => (
            <p key={i} className="sense">
              <i>{s.pos}</i> {s.def}
              {s.example && (
                <>
                  <br />
                  <i>“{s.example}”</i>
                </>
              )}
            </p>
          ))}
          {!local && !online && !offline && <p className="muted">Loading the dictionary…</p>}
          {!local && online && !online.senses.length && !online.tr && (
            <p className="muted">No entry found. Ask Claude below or open Cambridge.</p>
          )}
          {offline && <small className="error">Online dictionary not reachable.</small>}
        </>
      )}
      {target.sentence && (
        <p className="sense muted" style={{ marginTop: 8 }}>
          In your text: “{target.sentence.length > 180 ? target.sentence.slice(0, 180) + '…' : target.sentence}”
        </p>
      )}
      <div className="row" style={{ gap: 6, marginTop: 10 }}>
        <button className={`small ${saved ? 'on' : 'primary'}`} onClick={toggleSave}>
          {saved ? '★ Saved' : '☆ Save word'}
        </button>
        <button className="small" onClick={askAi} disabled={aiBusy}>
          {aiBusy ? 'Thinking…' : 'Explain in context'}
        </button>
        <button
          className="small"
          onClick={() => {
            close()
            tutor.ask(
              target.sentence,
              `Explain “${head}” as used here: meaning, Turkish equivalent, pronunciation and two more natural examples.`,
            )
          }}
        >
          Ask Claude
        </button>
      </div>
      <div className="row" style={{ gap: 12, marginTop: 10, fontSize: '.85rem' }}>
        <a href={youglishUrl(head)} target="_blank" rel="noreferrer">
          YouGlish
        </a>
        <a href={cambridgeUrl(head)} target="_blank" rel="noreferrer">
          Cambridge EN-TR
        </a>
        <a href={oxfordUrl(head)} target="_blank" rel="noreferrer">
          Oxford
        </a>
      </div>
      {(ai || aiError) && (
        <div className="md" style={{ marginTop: 10, borderTop: '1px solid var(--line)', paddingTop: 8 }}>
          {aiError ? <p className="error">{aiError}</p> : <Markdown>{ai}</Markdown>}
        </div>
      )}
    </div>
  )
}

const SPLIT = /(\s+)/

// Every word becomes tappable; the sentence around it goes to the popup for context.
export function Tappable({ text, source, current }: { text: string; source: string; current?: string }) {
  const open = useWordPopup()
  const { state } = useStore()
  const savedSet = new Set(state.saved.map((s) => s.word))
  const parts = text.split(SPLIT)
  const onClick = (e: React.MouseEvent<HTMLSpanElement>, i: number) => {
    const r = e.currentTarget.getBoundingClientRect()
    let start = i
    let end = i
    while (start > 0 && !/[.!?]["”’)]?$/.test(parts[start - 2] ?? '')) start -= 2
    while (end < parts.length - 1 && !/[.!?]["”’)]?$/.test(parts[end])) end += 2
    if (start < 0) start = 0
    open({
      raw: parts[i],
      sentence: parts
        .slice(start, end + 1)
        .join('')
        .trim(),
      source,
      x: r.left + r.width / 2,
      y: r.bottom,
    })
  }
  return (
    <>
      {parts.map((p, i) => {
        if (!p || SPLIT.test(p) || !/[A-Za-z]/.test(p)) return p
        const key = p.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '')
        return (
          <span
            key={i}
            className={`w${savedSet.has(key) ? ' saved' : ''}${current === key ? ' cur' : ''}`}
            onClick={(e) => onClick(e, i)}
          >
            {p}
          </span>
        )
      })}
    </>
  )
}
