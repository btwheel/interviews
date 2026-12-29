import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SCENARIOS, SELF_PRACTICE, type Scenario } from '../content/speaking'
import { BANKS } from '../content/phrases'
import { SPEAK } from '../content/resources'
import Resources from '../components/Resources'
import FeedbackView from '../components/FeedbackView'
import { Tappable } from '../components/WordPopup'
import { coachJson, coachStream } from '../lib/coach'
import { canRecognize, listen, saveVoice, savedVoice, speak, voices } from '../lib/speech'
import { addMistakes, uid, useStore, useStudyTimer, type Conversation, type Feedback } from '../lib/store'

export default function Speaking() {
  useStudyTimer('speak')
  const { state } = useStore()
  const [params] = useSearchParams()
  const bank = params.get('bank') ?? undefined
  const scenario = params.get('s') ?? undefined
  const [tab, setTab] = useState<'talk' | 'phrases' | 'how' | 'resources'>(bank ? 'phrases' : 'talk')
  useEffect(() => {
    if (bank) setTab('phrases')
    else if (scenario) setTab('talk')
  }, [bank, scenario])
  return (
    <div>
      <h1>Speaking</h1>
      <p className="lead">
        Small talk, meetings, standups, calls and travel: the phrases people really use, a role-play partner that
        listens and answers, and feedback on what you said.
      </p>
      <div className="tabs">
        <button className={tab === 'talk' ? 'on' : ''} onClick={() => setTab('talk')}>
          Conversation practice
        </button>
        <button className={tab === 'phrases' ? 'on' : ''} onClick={() => setTab('phrases')}>
          Phrase banks
        </button>
        <button className={tab === 'how' ? 'on' : ''} onClick={() => setTab('how')}>
          How to practise
        </button>
        <button className={tab === 'resources' ? 'on' : ''} onClick={() => setTab('resources')}>
          Tutors and partners
        </button>
      </div>
      {tab === 'talk' && <Talk key={scenario} initial={scenario} />}
      {tab === 'phrases' && <Phrases key={bank} initial={bank} />}
      {tab === 'how' && (
        <div className="grid">
          {SELF_PRACTICE.map((p) => (
            <div key={p.title} className="card">
              <h3>{p.title}</h3>
              <p className="muted" style={{ margin: 0 }}>
                {p.body}
              </p>
            </div>
          ))}
        </div>
      )}
      {tab === 'resources' && <Resources items={SPEAK} level={state.level} />}
    </div>
  )
}

function Phrases({ initial }: { initial?: string }) {
  const [id, setId] = useState(BANKS.some((b) => b.id === initial) ? initial! : BANKS[0].id)
  const b = BANKS.find((x) => x.id === id)!
  const [rate, setRate] = useState(0.95)
  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="row" style={{ gap: 6 }}>
        {BANKS.map((x) => (
          <button key={x.id} className={`small ${x.id === id ? 'on' : ''}`} onClick={() => setId(x.id)}>
            {x.title}
          </button>
        ))}
        <span className="spacer" />
        <div className="seg">
          {[0.8, 0.95, 1.1].map((r) => (
            <button key={r} className={rate === r ? 'on' : ''} onClick={() => setRate(r)}>
              {r}×
            </button>
          ))}
        </div>
      </div>
      <p className="sub">{b.intro}</p>
      {b.groups.map((g) => (
        <section key={g.title}>
          <h3>{g.title}</h3>
          <div className="list">
            {g.phrases.map(([en, tr]) => (
              <div key={en} className="phrase">
                <span>
                  <Tappable text={en} source={`phrases:${b.id}`} />
                </span>
                <span className="tr">{tr}</span>
                <button className="small ghost" onClick={() => speak(en, rate)} aria-label={`Listen: ${en}`}>
                  ▶
                </button>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function Talk({ initial }: { initial?: string }) {
  const { state } = useStore()
  const [area, setArea] = useState<Scenario['area'] | 'all'>('all')
  const [sc, setSc] = useState<Scenario | null>(() => SCENARIOS.find((x) => x.id === initial) ?? null)
  const [past, setPast] = useState<Conversation | null>(null)
  if (sc) return <Chat key={sc.id} sc={sc} back={() => setSc(null)} />
  if (past) return <PastChat c={past} back={() => setPast(null)} />
  const areas = [...new Set(SCENARIOS.map((s) => s.area))]
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="note teal">
        Pick a situation. Claude plays the other person in short spoken lines at your level. Speak with the microphone
        {canRecognize ? '' : ' (not available in this browser; type instead)'} or type. When you finish, ask for
        feedback: your mistakes go to the grammar lessons.
      </div>
      <div className="row" style={{ gap: 6 }}>
        <button className={`small ${area === 'all' ? 'on' : ''}`} onClick={() => setArea('all')}>
          All
        </button>
        {areas.map((a) => (
          <button key={a} className={`small ${area === a ? 'on' : ''}`} onClick={() => setArea(a)}>
            {a}
          </button>
        ))}
      </div>
      <div className="grid">
        {SCENARIOS.filter((s) => area === 'all' || s.area === area).map((s) => (
          <button
            key={s.id}
            className="card"
            onClick={() => setSc(s)}
            style={{ textAlign: 'left', display: 'block', minHeight: 0 }}
          >
            <div className="row" style={{ gap: 6, marginBottom: 6 }}>
              <span className="tag lvl">{s.level}</span>
              <span className="tag">{s.area}</span>
              {state.conversations.some((c) => c.scenario === s.id) && <span className="tag good">done</span>}
            </div>
            <h3>{s.title}</h3>
            <small>{s.setting}</small>
          </button>
        ))}
      </div>
      {state.conversations.length > 0 && (
        <>
          <h2>Past conversations</h2>
          <div className="list">
            {state.conversations.slice(0, 10).map((c) => (
              <button
                key={c.id}
                className="ghost"
                style={{ justifyContent: 'space-between', borderRadius: 0 }}
                onClick={() => setPast(c)}
              >
                <span>
                  {SCENARIOS.find((s) => s.id === c.scenario)?.title} · {new Date(c.date).toLocaleString('en-GB')}
                </span>
                <span className="row" style={{ gap: 6 }}>
                  <span className="tag">{c.turns.filter((t) => t.who === 'me').length} turns</span>
                  {c.feedback && <span className="tag lvl">{c.feedback.level}</span>}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function PastChat({ c, back }: { c: Conversation; back: () => void }) {
  return (
    <div className="stack">
      <button className="ghost" onClick={back} style={{ alignSelf: 'start' }}>
        ← Back
      </button>
      <div className="chat">
        {c.turns.map((t, i) => (
          <div key={i} className={`bubble ${t.who}`}>
            {t.text}
          </div>
        ))}
      </div>
      {c.feedback && <FeedbackView fb={c.feedback} />}
    </div>
  )
}

function Chat({ sc, back }: { sc: Scenario; back: () => void }) {
  const { state, update } = useStore()
  const [turns, setTurns] = useState<Conversation['turns']>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [mic, setMic] = useState(false)
  const [voiceOn, setVoiceOn] = useState(true)
  const [err, setErr] = useState('')
  const [fb, setFb] = useState<Feedback | null>(null)
  const [fbBusy, setFbBusy] = useState(false)
  const [vlist, setVlist] = useState<SpeechSynthesisVoice[]>(() => voices())
  const [voice, setVoice] = useState(savedVoice)
  const session = useRef<string | undefined>(undefined)
  const stopMic = useRef<null | (() => void)>(null)
  const box = useRef<HTMLDivElement>(null)
  const convId = useRef(uid())
  const bank = BANKS.find((b) => b.id === sc.bank)

  useEffect(() => {
    const on = () => setVlist(voices())
    speechSynthesis.addEventListener('voiceschanged', on)
    return () => speechSynthesis.removeEventListener('voiceschanged', on)
  }, [])
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' })
  }, [turns])
  useEffect(
    () => () => {
      speechSynthesis.cancel()
      stopMic.current?.()
    },
    [],
  )

  const send = async (message: string) => {
    setErr('')
    setBusy(true)
    const mine = message.trim()
    const base = mine ? [...turns, { who: 'me' as const, text: mine }] : turns
    setTurns([...base, { who: 'ai', text: '' }])
    setInput('')
    let reply = ''
    try {
      await coachStream(
        {
          mode: 'chat',
          scenario: `${sc.title}. ${sc.setting} Learner goals: ${sc.goals.join('; ')}.`,
          role: sc.role,
          level: state.level,
          message: mine,
          session: session.current,
        },
        {
          text: (t) => {
            reply += t
            setTurns([...base, { who: 'ai', text: reply }])
          },
          session: (id) => (session.current = id),
        },
      )
      if (voiceOn && reply) speak(reply, 0.95)
    } catch (e) {
      setErr((e as Error).message)
      setTurns(base)
    }
    setBusy(false)
  }

  useEffect(() => {
    send('')
    // The partner opens the role-play once when the chat mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggleMic = () => {
    if (mic) {
      stopMic.current?.()
      setMic(false)
      return
    }
    speechSynthesis.cancel()
    setMic(true)
    let last = ''
    stopMic.current = listen({
      onText: (t, final) => {
        last = t
        setInput(t)
        if (final) {
          setMic(false)
          send(t)
        }
      },
      onEnd: () => {
        setMic(false)
        if (last && !busy) setInput(last)
      },
      onError: (e) => {
        setErr(e)
        setMic(false)
      },
    })
  }

  const finish = async () => {
    setFbBusy(true)
    setErr('')
    const transcript = turns.map((t) => `${t.who === 'me' ? 'Learner' : 'Partner'}: ${t.text}`).join('\n')
    try {
      const f = await coachJson<Feedback>({
        mode: 'feedback',
        scenario: `${sc.title}: ${sc.setting}`,
        transcript,
        level: state.level,
      })
      setFb(f)
      const c: Conversation = { id: convId.current, scenario: sc.id, date: Date.now(), turns, feedback: f }
      update((s) =>
        addMistakes(
          { ...s, conversations: [c, ...s.conversations.filter((x) => x.id !== c.id)].slice(0, 100) },
          f.errors,
          'speaking',
        ),
      )
    } catch (e) {
      setErr((e as Error).message)
    }
    setFbBusy(false)
  }

  const myTurns = turns.filter((t) => t.who === 'me').length
  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="row between">
        <button className="ghost" onClick={back}>
          ← Situations
        </button>
        <div className="row">
          <label className="row" style={{ gap: 6 }}>
            <input type="checkbox" checked={voiceOn} onChange={(e) => setVoiceOn(e.target.checked)} /> Read replies
            aloud
          </label>
          {vlist.length > 0 && (
            <select
              value={voice}
              onChange={(e) => {
                setVoice(e.target.value)
                saveVoice(e.target.value)
              }}
              aria-label="Voice"
            >
              <option value="">Default voice</option>
              {vlist.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{sc.title}</h2>
        <p className="muted" style={{ margin: 0 }}>
          {sc.setting}
        </p>
        <div className="row" style={{ gap: 6, marginTop: 8 }}>
          {sc.goals.map((g) => (
            <span key={g} className="tag">
              {g}
            </span>
          ))}
        </div>
      </div>
      <div className="grid wide" style={{ alignItems: 'start' }}>
        <div className="stack">
          <div className="chat card" ref={box} style={{ minHeight: 260 }}>
            {turns.map((t, i) => (
              <div key={i} className={`bubble ${t.who}`}>
                {t.who === 'ai' ? (
                  t.text ? (
                    <Tappable text={t.text} source={`speaking:${sc.id}`} />
                  ) : (
                    <span className="muted">…</span>
                  )
                ) : (
                  t.text
                )}
                {t.who === 'ai' && t.text && (
                  <button className="ghost small" onClick={() => speak(t.text, 0.95)} aria-label="Listen again">
                    ▶
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="row">
            {canRecognize && (
              <button className={mic ? 'accent' : 'primary'} onClick={toggleMic} disabled={busy}>
                {mic ? '■ Listening…' : '● Speak'}
              </button>
            )}
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && input.trim() && !busy && send(input)}
              placeholder={canRecognize ? 'Or type your answer' : 'Type your answer'}
              style={{ flex: 1, minWidth: 180 }}
            />
            <button onClick={() => send(input)} disabled={busy || !input.trim()}>
              Send
            </button>
          </div>
          {err && <p className="error">{err}</p>}
          <div className="row">
            <button className="primary" onClick={finish} disabled={fbBusy || myTurns < 2}>
              {fbBusy ? 'Analysing…' : 'Finish and get feedback'}
            </button>
            {myTurns < 2 && <small>Say at least two things first.</small>}
          </div>
        </div>
        {bank && (
          <div className="card">
            <h3>Phrases for this situation</h3>
            {bank.groups.slice(0, 3).map((g) => (
              <div key={g.title} style={{ marginBottom: 10 }}>
                <small>
                  <b>{g.title}</b>
                </small>
                {g.phrases.slice(0, 5).map(([en, tr]) => (
                  <div key={en} className="row" style={{ gap: 6 }}>
                    <button className="ghost small" onClick={() => speak(en, 0.95)} aria-label={`Listen: ${en}`}>
                      ▶
                    </button>
                    <span>{en}</span> <small>{tr}</small>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
      {fb && <FeedbackView fb={fb} />}
    </div>
  )
}
