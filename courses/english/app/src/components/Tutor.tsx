import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { showPast } from '../../../../../tutor/chats'
import { handOver, hosted } from '../../../../../tutor/hosted'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useStore } from '../lib/store'

interface Message {
  role: 'user' | 'assistant'
  text: string
  quote?: string
  page?: string
  error?: boolean
}

interface Chat {
  session?: string
  workspace?: string
  messages: Message[]
}

const STORE = 'english-tutor-chat-v1'
const TutorContext = createContext<{ ask: (quote?: string, question?: string) => void }>({ ask: () => {} })
export const useTutor = () => useContext(TutorContext)

const quick = [
  'What does this mean? Türkçe açıkla',
  'Is this natural English?',
  'Give me 3 example sentences',
  'How do I pronounce it?',
  'Explain the grammar here',
]
const starters = [
  'How do I sound polite when I disagree in a meeting?',
  '“since” mı “for” mu? Örneklerle anlat',
  'Correct this: I am agree with you, we can make a meeting tomorrow.',
  'What is the difference between “actually” and “aslında”?',
]

const toolLabel = (name: string) =>
  name.includes('search') || name.includes('list_')
    ? 'Searching your lessons'
    : name.includes('__read')
      ? 'Reading a lesson'
      : name === 'WebFetch'
        ? 'Reading the link'
        : name === 'WebSearch'
          ? 'Searching the web'
          : 'Working'

function load(): Chat {
  try {
    return JSON.parse(localStorage.getItem(STORE) ?? '') as Chat
  } catch {
    return { messages: [] }
  }
}

export function TutorProvider({ children }: { children: ReactNode }) {
  const { state } = useStore()
  const [open, setOpen] = useState(false)
  const [chat, setChat] = useState<Chat>(load)
  const [quote, setQuote] = useState<string>()
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const [past, setPast] = useState(false)
  const [pop, setPop] = useState<{ x: number; y: number; text: string } | null>(null)
  const abort = useRef<AbortController | null>(null)
  const panel = useRef<HTMLElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const pending = useRef<string | null>(null)
  const loc = useLocation()

  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify(chat))
  }, [chat])
  useEffect(() => {
    document.documentElement.dataset.tutor = open ? 'open' : 'closed'
  }, [open])
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight })
  }, [chat, busy])

  const send = async (question: string, q = quote) => {
    if (running || (!question.trim() && !q)) return
    const title = document.querySelector('.main h1')?.textContent?.trim() ?? ''
    const path = loc.pathname
    const user: Message = {
      role: 'user',
      text: question.trim() || 'Explain this to me.',
      quote: q,
      page: title || path,
    }
    setPast(false)
    setChat((c) => ({
      ...c,
      messages: [
        ...c.messages,
        user,
        { role: 'assistant', text: hosted ? handOver({ title, selection: user.quote, question: user.text }) : '' },
      ],
    }))
    setDraft('')
    setQuote(undefined)
    if (hosted) return
    setBusy('Thinking')
    setRunning(true)
    const ctrl = new AbortController()
    abort.current = ctrl
    const appendText = (t: string, error = false) =>
      setChat((c) => {
        const msgs = [...c.messages]
        const last = msgs[msgs.length - 1]
        msgs[msgs.length - 1] = { ...last, text: last.text + t, error: error || last.error }
        return { ...c, messages: msgs }
      })
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-tutor': '1' },
        body: JSON.stringify({
          workspace: chat.workspace ?? 'english',
          page: { title: `${title} (learner level ${state.level})`, path },
          selection: user.quote,
          question: user.text,
          session: chat.session,
        }),
        signal: ctrl.signal,
      })
      if (!res.ok || !res.body)
        throw new Error(
          res.status === 404
            ? 'Claude needs the interview service. Start it with: sh ops/start.sh.'
            : `The tutor service answered ${res.status}.`,
        )
      const reader = res.body.getReader()
      const dec = new TextDecoder()
      let buf = ''
      let gap = false
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        buf += dec.decode(value, { stream: true })
        let i
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const line = buf.slice(0, i)
          buf = buf.slice(i + 2)
          if (!line.startsWith('data: ')) continue
          const e = JSON.parse(line.slice(6))
          if (e.type === 'session') setChat((c) => ({ ...c, session: e.id }))
          else if (e.type === 'text') {
            if (gap) appendText('\n\n')
            gap = false
            appendText(e.text)
            setBusy(null)
          } else if (e.type === 'tool') {
            setBusy(toolLabel(e.name))
            gap = true
          } else if (e.type === 'error') appendText(`\n\n${e.message}`, true)
        }
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') appendText((err as Error).message, true)
    } finally {
      setBusy(null)
      setRunning(false)
      abort.current = null
    }
  }

  const ask = useCallback((q?: string, question?: string) => {
    if (q) setQuote(q)
    setOpen(true)
    setPop(null)
    window.getSelection()?.removeAllRanges()
    if (question) pending.current = JSON.stringify({ q, question })
    else setTimeout(() => input.current?.focus(), 50)
  }, [])

  useEffect(() => {
    if (!pending.current || running) return
    const { q, question } = JSON.parse(pending.current) as { q?: string; question: string }
    pending.current = null
    send(question, q)
  })

  useEffect(() => {
    // Touch and Pencil selections end without a pointer up on the text, so selectionchange drives the pill too.
    let mouseDragging = false
    let tappingPop = false
    let touchSelect = false
    let settle = 0
    const show = () => {
      if (tappingPop) return
      const sel = window.getSelection()
      const text = sel?.toString().trim() ?? ''
      if (!sel || sel.rangeCount === 0 || text.length < 2) return setPop(null)
      const node = sel.anchorNode
      const el = node instanceof Element ? node : node?.parentElement
      if (el?.closest('.tutor-pop, textarea, input, .tutor, .pop')) return
      const rects = sel.getRangeAt(0).getClientRects()
      const end = rects[rects.length - 1] ?? sel.getRangeAt(0).getBoundingClientRect()
      // Leaves room for the iOS selection handle under the last line.
      const gap = touchSelect ? 26 : 8
      const below = end.bottom + gap + 36 < window.innerHeight
      setPop({
        x: Math.max(70, Math.min(end.right, window.innerWidth - 80)),
        y: below ? end.bottom + gap : end.top - 42,
        text: text.slice(0, 4000),
      })
    }
    const onUp = (e: PointerEvent) => {
      mouseDragging = false
      if ((e.target as HTMLElement).closest('.tutor-pop, textarea, input, .tutor, .pop')) return
      setTimeout(show, 0)
    }
    const onDown = (e: PointerEvent) => {
      tappingPop = !!(e.target as HTMLElement).closest('.tutor-pop')
      if (tappingPop) return
      touchSelect = e.pointerType !== 'mouse'
      mouseDragging = e.pointerType === 'mouse'
      setPop(null)
    }
    const onSelection = () => {
      if (mouseDragging || tappingPop) return
      clearTimeout(settle)
      settle = window.setTimeout(show, 250)
    }
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault()
        const text = window.getSelection()?.toString().trim()
        ask(text && text.length > 1 ? text.slice(0, 4000) : undefined)
      } else if (e.key === 'Escape') {
        setPop(null)
        if (panel.current?.contains(document.activeElement)) setOpen(false)
      }
    }
    const hide = () => setPop(null)
    document.addEventListener('pointerup', onUp)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('selectionchange', onSelection)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', hide, true)
    return () => {
      clearTimeout(settle)
      document.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('selectionchange', onSelection)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', hide, true)
    }
  }, [ask])

  const swap = (next: Chat) => {
    abort.current?.abort()
    setChat(next)
    setQuote(undefined)
    setPast(false)
  }
  const reset = () => swap({ messages: [] })
  const old = useCallback(
    (host: HTMLDivElement | null) =>
      host ? showPast(host, { workspace: 'english', session: chat.session, onOpen: swap }) : undefined,
    [past],
  )
  const history = () => setPast(!past)

  return (
    <TutorContext.Provider value={{ ask }}>
      {children}

      {pop && (
        <button
          className="tutor-pop"
          style={{ left: pop.x, top: pop.y }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => ask(pop.text)}
        >
          <ClaudeMark /> Ask Claude
        </button>
      )}

      {!open && (
        <button className="tutor-fab" onClick={() => ask()} title="Ask Claude (⌘J)">
          <ClaudeMark /> Ask Claude
        </button>
      )}

      <aside
        ref={panel}
        className={open ? 'tutor open' : 'tutor'}
        aria-hidden={!open}
        aria-label="Claude English tutor"
      >
        <header className="tutor-head">
          <span className="tutor-badge">
            <ClaudeMark />
          </span>
          <div className="grow">
            <strong>Claude</strong>
            <span>English tutor · level {state.level}</span>
          </div>
          {!hosted && (
            <button className={past ? 'ghost small on' : 'ghost small'} aria-pressed={past} onClick={history}>
              Past chats
            </button>
          )}
          {chat.messages.length > 0 && (
            <button className="ghost small" onClick={reset}>
              New chat
            </button>
          )}
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close tutor">
            ✕
          </button>
        </header>

        {past && <div className="tutor-body tutor-old" ref={old} />}
        <div className="tutor-body" hidden={past} ref={scroller}>
          {chat.messages.length === 0 && (
            <div className="tutor-empty">
              <span className="tutor-badge big">
                <ClaudeMark />
              </span>
              <h3>Ask anything about English</h3>
              <p>
                Select a word or sentence anywhere and press <b>Ask Claude</b>, or press <kbd>⌘J</kbd>. Write in Turkish
                or English. Follow-up questions keep the context.
              </p>
              <div className="tutor-quick">
                {starters.map((q) => (
                  <button key={q} className="chip-btn" onClick={() => send(q)}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
          {chat.messages.map((m, i) =>
            m.role === 'user' ? (
              <div key={i} className="msg user">
                {m.quote && (
                  <blockquote className="msg-quote">
                    {m.quote.length > 280 ? m.quote.slice(0, 280) + '…' : m.quote}
                  </blockquote>
                )}
                <p>{m.text}</p>
                {m.page && <span className="msg-page">on {m.page}</span>}
              </div>
            ) : (
              <div key={i} className={m.error ? 'msg bot error' : 'msg bot'}>
                {m.text ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.text}</ReactMarkdown> : null}
              </div>
            ),
          )}
          {busy && (
            <div className="tutor-status">
              <span className="dots">
                <i />
                <i />
                <i />
              </span>
              {busy}…
            </div>
          )}
        </div>

        <footer className="tutor-input">
          {quote && (
            <div className="quote-chip">
              <span className="quote-text">“{quote.length > 160 ? quote.slice(0, 160) + '…' : quote}”</span>
              <button className="quote-x" onClick={() => setQuote(undefined)} aria-label="Remove selected text">
                ✕
              </button>
            </div>
          )}
          {quote && (
            <div className="tutor-quick">
              {quick.map((q) => (
                <button key={q} className="chip-btn" onClick={() => send(q)}>
                  {q}
                </button>
              ))}
            </div>
          )}
          <div className="tutor-compose">
            <textarea
              ref={input}
              rows={2}
              value={draft}
              placeholder={quote ? 'Ask about the selected text…' : 'Ask in English or Turkish, or paste a link…'}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  send(draft)
                }
              }}
            />
            {running ? (
              <button className="send" onClick={() => abort.current?.abort()} aria-label="Stop">
                ■
              </button>
            ) : (
              <button className="send" onClick={() => send(draft)} disabled={!draft.trim() && !quote} aria-label="Send">
                ↑
              </button>
            )}
          </div>
        </footer>
      </aside>
    </TutorContext.Provider>
  )
}

export function ClaudeMark() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden fill="currentColor">
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x="11" y="2.5" width="2" height="8" rx="1" transform={`rotate(${i * 45} 12 12)`} />
      ))}
    </svg>
  )
}
