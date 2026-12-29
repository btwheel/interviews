import { useCallback, useEffect, useRef, useState } from 'react'
import { showPast } from '../../../tutor/chats'
import { handOver, hosted } from '../../../tutor/hosted'
import { lang, t } from '../i18n'
import { Icon } from './Icon'
import { Markdown } from './Markdown'
import '../tutor.css'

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
interface Props {
  workspace: string
  starters: string[]
  context?: string
  lessonLink?: (path: string) => { href: string; title: string } | undefined
}

const quick = [t('Explain this simply'), t('Show me an example'), t('How would an interviewer ask about this?')]
const own = '.tutor-pop, .tutor-input, textarea, input'
const LIMIT = 4000

const toolLabel = (name: string) =>
  name.includes('search') || name.includes('list_')
    ? t('Searching the lessons')
    : name.includes('__read')
      ? t('Reading a lesson')
      : name === 'WebFetch'
        ? t('Reading the link')
        : name === 'WebSearch'
          ? t('Searching the web')
          : t('Working')

const elementOf = (node: Node | null) => (node instanceof Element ? node : node?.parentElement)
const selected = () => {
  const sel = getSelection()
  const text = sel?.toString().trim() ?? ''
  return sel?.rangeCount && text.length > 1 && !elementOf(sel.anchorNode)?.closest(own)
    ? { text: text.slice(0, LIMIT), range: sel.getRangeAt(0) }
    : undefined
}

const heading = () =>
  document.querySelector('main h1, .desk-top strong')?.firstChild?.textContent?.trim() ?? document.title

export function Tutor({ workspace, starters, context, lessonLink }: Props) {
  const store = `tutor-${workspace}`
  const [chat, setChat] = useState<Chat>(() => JSON.parse(localStorage.getItem(store) ?? '{"messages":[]}') as Chat)
  const [open, setOpen] = useState(false)
  const [quote, setQuote] = useState<string>()
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState('')
  const [running, setRunning] = useState(false)
  const [past, setPast] = useState(false)
  const [pop, setPop] = useState<{ x: number; y: number; text: string }>()
  const abort = useRef<AbortController>(null)
  const opener = useRef<HTMLButtonElement>(null),
    panel = useRef<HTMLElement>(null),
    input = useRef<HTMLTextAreaElement>(null),
    scroller = useRef<HTMLDivElement>(null)

  useEffect(() => localStorage.setItem(store, JSON.stringify(chat)), [store, chat])
  useEffect(() => {
    document.documentElement.toggleAttribute('data-tutor', open)
  }, [open])
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight })
  }, [chat, busy, open])

  const ask = useCallback((text?: string) => {
    if (text) setQuote(text)
    setOpen(true)
    setPop(undefined)
    getSelection()?.removeAllRanges()
    setTimeout(() => input.current?.focus({ preventScroll: true }), 60)
  }, [])
  const close = useCallback(() => {
    setOpen(false)
    setTimeout(() => opener.current?.focus({ preventScroll: true }), 0)
  }, [])

  useEffect(() => {
    // Touch selections end without a pointer up on the text, so selectionchange also places the button.
    let dragging = false,
      tapping = false,
      touch = false,
      settle = 0
    const show = () => {
      if (tapping) return
      const found = selected()
      if (!found) return setPop(undefined)
      const end = [...found.range.getClientRects()].at(-1) ?? found.range.getBoundingClientRect()
      const gap = touch ? 26 : 8
      setPop({
        x: Math.max(76, Math.min(end.right, innerWidth - 84)),
        y: Math.max(8, end.bottom + gap + 44 < innerHeight ? end.bottom + gap : end.top - 48),
        text: found.text,
      })
    }
    const up = () => {
      dragging = false
      setTimeout(show, 0)
    }
    const down = (e: PointerEvent) => {
      tapping = !!(e.target as Element).closest('.tutor-pop')
      if (tapping) return
      touch = e.pointerType !== 'mouse'
      dragging = !touch
      setPop(undefined)
    }
    const changed = () => {
      if (!dragging && !tapping) {
        clearTimeout(settle)
        settle = window.setTimeout(show, 250)
      }
    }
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault()
        ask(selected()?.text)
      } else if (e.key === 'Escape') {
        setPop(undefined)
        if (panel.current?.contains(document.activeElement)) close()
      }
    }
    const hide = () => setPop(undefined)
    document.addEventListener('pointerup', up)
    document.addEventListener('pointerdown', down)
    document.addEventListener('selectionchange', changed)
    document.addEventListener('keydown', key)
    addEventListener('scroll', hide, true)
    return () => {
      clearTimeout(settle)
      document.removeEventListener('pointerup', up)
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('selectionchange', changed)
      document.removeEventListener('keydown', key)
      removeEventListener('scroll', hide, true)
    }
  }, [ask, close])

  const send = async (question: string) => {
    if (running || (!question.trim() && !quote)) return
    const title = heading()
    const path = location.hash.slice(1) || location.pathname
    const user: Message = { role: 'user', text: question.trim() || t('Explain this to me.'), quote, page: title }
    const last = (change: (m: Message) => Message) =>
      setChat((c) => ({ ...c, messages: c.messages.map((m, i) => (i === c.messages.length - 1 ? change(m) : m)) }))
    const append = (text: string) => last((m) => ({ ...m, text: m.text + text }))
    // A failed session cannot be resumed, so the next question starts a new one.
    const fail = (text: string) => {
      last((m) => ({ ...m, text: `${m.text}\n\n${text}`.trim(), error: true }))
      setChat((c) => ({ ...c, session: undefined }))
    }
    setPast(false)
    setChat((c) => ({
      ...c,
      messages: [
        ...c.messages,
        user,
        {
          role: 'assistant',
          text: hosted ? handOver({ title, selection: user.quote, question: user.text, lang }) : '',
        },
      ],
    }))
    setDraft('')
    setQuote(undefined)
    if (hosted) return
    setBusy(t('Thinking'))
    setRunning(true)
    const control = (abort.current = new AbortController())
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-tutor': '1' },
        signal: control.signal,
        body: JSON.stringify({
          workspace: chat.workspace ?? workspace,
          page: { title, path },
          context,
          selection: user.quote,
          question: user.text,
          session: chat.session,
        }),
      })
      if (!res.ok || !res.body)
        throw new Error(t('Claude is not available here. The server answered {n}.', { n: res.status }))
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
      let buffer = '',
        gap = false
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        const lines = (buffer + value).split('\n\n')
        buffer = lines.pop()!
        for (const line of lines) {
          const e = JSON.parse(line.slice(6))
          if (e.type === 'session') setChat((c) => ({ ...c, session: e.id }))
          else if (e.type === 'text') {
            append(gap ? `\n\n${e.text}` : e.text)
            gap = false
            setBusy('')
          } else if (e.type === 'tool') {
            setBusy(toolLabel(e.name))
            gap = true
          } else if (e.type === 'error') fail(e.message)
        }
      }
    } catch (e) {
      if (!control.signal.aborted) fail((e as Error).message)
    } finally {
      if (abort.current === control) {
        setBusy('')
        setRunning(false)
      }
    }
  }

  const swap = (next: Chat) => {
    abort.current?.abort()
    abort.current = null
    setBusy('')
    setRunning(false)
    setChat(next)
    setQuote(undefined)
    setPast(false)
  }
  const old = useCallback(
    (host: HTMLDivElement | null) =>
      host ? showPast(host, { workspace, page: heading(), lang, session: chat.session, onOpen: swap }) : undefined,
    [past],
  )
  const history = () => setPast(!past)
  const reset = () => {
    swap({ messages: [] })
    input.current?.focus()
  }
  const link = (md: string) =>
    md.replace(/`([^`\n]+)`/g, (all, path: string) => {
      const l = /^[\w./-]+$/.test(path) && (path.includes('/') || path.endsWith('.md')) ? lessonLink?.(path) : undefined
      return l ? `[${l.title}](${l.href})` : all
    })
  const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n)}…` : s)

  return (
    <div className="tutor-root">
      {pop && (
        <button
          className="tutor-pop"
          style={{ left: pop.x, top: pop.y }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => ask(pop.text)}
        >
          <Icon name="ai" size={17} />
          {t('Ask Claude')}
        </button>
      )}
      {!open && (
        <button ref={opener} className="tutor-open" onClick={() => ask()} title={`${t('Ask Claude')} (⌘J)`}>
          <Icon name="ai" size={19} />
          {t('Ask Claude')}
        </button>
      )}
      <aside ref={panel} className={open ? 'tutor on' : 'tutor'} inert={!open} aria-label={t('Ask Claude')}>
        <header>
          <strong>Claude</strong>
          {!hosted && (
            <button className="tutor-text" aria-pressed={past} onClick={history}>
              {t('Past chats')}
            </button>
          )}
          {chat.messages.length > 0 && (
            <button className="tutor-text" onClick={reset}>
              {t('New chat')}
            </button>
          )}
          <button className="tutor-icon" onClick={close} aria-label={t('Close')}>
            <Icon name="x" />
          </button>
        </header>
        {past && <div className="tutor-log tutor-old" ref={old} />}
        <div
          className="tutor-log"
          hidden={past}
          ref={scroller}
          onClick={(e) => {
            if ((e.target as Element).closest('a[href^="#"]') && innerWidth < 1100) setOpen(false)
          }}
        >
          {!chat.messages.length && (
            <div className="tutor-empty">
              <h2>{t('Ask about anything on this page')}</h2>
              <p>{t('Select any text and press Ask Claude. Claude reads the lessons before it answers.')}</p>
              {!quote && (
                <div className="tutor-chips">
                  {starters.map((q) => (
                    <button key={q} onClick={() => send(q)}>
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          {chat.messages.map((m, i) =>
            m.role === 'user' ? (
              <div key={i} className="tutor-me">
                {m.quote && <blockquote>{clip(m.quote, 280)}</blockquote>}
                <p>{m.text}</p>
                {m.page && <small>{m.page}</small>}
              </div>
            ) : (
              m.text && (
                <div key={i} className={m.error ? 'tutor-said failed' : 'tutor-said'}>
                  <Markdown>{link(m.text)}</Markdown>
                </div>
              )
            ),
          )}
          <p className="tutor-busy" role="status">
            {busy && (
              <>
                <i aria-hidden />
                {busy}
              </>
            )}
          </p>
        </div>
        <form
          className="tutor-input"
          onSubmit={(e) => {
            e.preventDefault()
            send(draft)
          }}
        >
          {quote && (
            <>
              <div className="tutor-quote">
                <span>{clip(quote, 160)}</span>
                <button
                  type="button"
                  className="tutor-icon"
                  onClick={() => setQuote(undefined)}
                  aria-label={t('Remove the selected text')}
                >
                  <Icon name="x" size={16} />
                </button>
              </div>
              <div className="tutor-chips">
                {quick.map((q) => (
                  <button type="button" key={q} disabled={running} onClick={() => send(q)}>
                    {q}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="tutor-line">
            <textarea
              ref={input}
              rows={2}
              value={draft}
              aria-label={t('Your question')}
              placeholder={quote ? t('Ask about the selected text') : t('Ask a question or paste a link')}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault()
                  send(draft)
                }
              }}
            />
            {running ? (
              <button
                type="button"
                className="tutor-send"
                onClick={() => abort.current?.abort()}
                aria-label={t('Stop')}
              >
                <Icon name="stop" />
              </button>
            ) : (
              <button className="tutor-send" disabled={!draft.trim() && !quote} aria-label={t('Send')}>
                <Icon name="up" />
              </button>
            )}
          </div>
        </form>
      </aside>
    </div>
  )
}
