import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { areas, allItems, type Item } from '../content/interview'
import { Markdown } from '../components/Markdown'
import { useProgress, type InterviewRecord } from '../store/progress'
import { gradeWithClaude, type AiGrade } from '../lib/aiInterviewer'
import type { ScoreSet } from '../types'

const dims: { key: keyof ScoreSet; label: string; hint: string }[] = [
  { key: 'accuracy', label: 'Technical accuracy', hint: 'Facts and mechanisms are correct.' },
  { key: 'depth', label: 'Depth', hint: 'Goes past definitions to how it works.' },
  { key: 'problemSolving', label: 'Problem solving', hint: 'Structures the problem, handles edge cases.' },
  { key: 'tradeoffs', label: 'Trade-offs', hint: 'Names alternatives and when each wins.' },
  { key: 'judgment', label: 'Engineering judgment', hint: 'Production concerns: failure, cost, operability.' },
  { key: 'communication', label: 'Communication', hint: 'Clear order, concise, checks assumptions.' },
]
const levelText = ['', '1 · missing', '2 · partial', '3 · solid', '4 · strong']
const WEAK = 2.5
const MOCK_SIZE = 8

const avg = (s: ScoreSet) => Object.values(s).reduce((a, b) => a + b, 0) / 6
const shuffle = <T,>(xs: T[]) => [...xs].sort(() => Math.random() - 0.5)

function buildMock(): Item[] {
  const byArea = areas.map((a) => shuffle(allItems.filter((i) => i.area === a.id)))
  const picked: Item[] = []
  const warm = shuffle(allItems.filter((i) => i.q.level === 'warm-up'))[0]
  if (warm) picked.push(warm)
  for (const list of shuffle(byArea)) {
    const it = list.find((i) => i.q.level !== 'warm-up' && !picked.includes(i))
    if (it) picked.push(it)
    if (picked.length >= MOCK_SIZE) break
  }
  return picked
}

function buildCheckpoint(): Item[] {
  const pool = allItems.filter((i) => i.area === 'kafka' || i.area === 'cdc' || i.area === 'streams')
  return shuffle(pool).slice(0, 6)
}

type Phase = 'answer' | 'followup' | 'review' | 'saved'

function Session({ items, onExit, title }: { items: Item[]; onExit: () => void; title: string }) {
  const { state, update } = useProgress()
  const [idx, setIdx] = useState(0)
  const [phase, setPhase] = useState<Phase>('answer')
  const [answer, setAnswer] = useState('')
  const [followQ, setFollowQ] = useState('')
  const [followA, setFollowA] = useState('')
  const [covered, setCovered] = useState<Record<number, boolean>>({})
  const [scores, setScores] = useState<ScoreSet>({ accuracy: 0, depth: 0, problemSolving: 0, tradeoffs: 0, judgment: 0, communication: 0 })
  const [ai, setAi] = useState<AiGrade | null>(null)
  const [aiErr, setAiErr] = useState('')
  const [aiBusy, setAiBusy] = useState(false)
  const [sessionScores, setSessionScores] = useState<number[]>([])
  const item = items[idx]

  if (!item) {
    const mean = sessionScores.length ? sessionScores.reduce((a, b) => a + b, 0) / sessionScores.length : 0
    return (
      <section className="card">
        <h2>{title}: finished</h2>
        <p>{sessionScores.length} answers scored. Average {mean.toFixed(2)} of 4.</p>
        <p className="muted small">Answers under {WEAK} were added to the revision queue on the dashboard.</p>
        <button onClick={onExit}>Back to the interview center</button>
      </section>
    )
  }

  const toFollowUp = () => {
    setFollowQ(item.q.followUps[Math.floor(Math.random() * item.q.followUps.length)] ?? '')
    setPhase(item.q.followUps.length ? 'followup' : 'review')
  }

  const askAi = async () => {
    setAiBusy(true); setAiErr('')
    try {
      const g = await gradeWithClaude(state.apiKey, item.q, item.topic, answer, followQ || undefined, followA || undefined)
      setAi(g)
      setScores(g.scores)
      setCovered(Object.fromEntries(item.q.keyPoints.map((k, i) => [i, g.covered.includes(k)])))
    } catch (e) {
      setAiErr((e as Error).message)
    } finally {
      setAiBusy(false)
    }
  }

  const complete = Object.values(scores).every((v) => v > 0)

  const save = () => {
    const a = avg(scores)
    const now = new Date().toISOString()
    const rec: InterviewRecord = {
      id: `${item.q.id}:${Date.now()}`, at: now, questionId: item.q.id, topic: item.topic, question: item.q.q, answer,
      followUp: followQ || undefined, followUpAnswer: followA || undefined,
      covered: Object.values(covered).filter(Boolean).length, total: item.q.keyPoints.length, scores, mode: ai ? 'ai' : 'rubric', feedback: ai?.feedback,
    }
    const missed = item.q.keyPoints.filter((_, i) => !covered[i])
    update((s) => ({
      ...s,
      interviews: [...s.interviews, rec],
      revision: a < WEAK ? [...s.revision, {
        id: `interview:${item.q.id}:${Date.now()}`, lessonId: item.lessonId, concept: item.topic,
        reason: `Interview answer scored ${a.toFixed(1)}/4: "${item.q.q.slice(0, 80)}${item.q.q.length > 80 ? '…' : ''}"`,
        exercise: `Write a new answer that covers: ${missed.slice(0, 4).join('; ') || 'the reference answer points'}. Then answer a different question from the same area.`,
        createdAt: now, done: false,
      }] : s.revision,
    }))
    setSessionScores((x) => [...x, a])
    setPhase('saved')
  }

  const next = () => {
    setIdx(idx + 1); setPhase('answer'); setAnswer(''); setFollowQ(''); setFollowA(''); setCovered({}); setAi(null); setAiErr('')
    setScores({ accuracy: 0, depth: 0, problemSolving: 0, tradeoffs: 0, judgment: 0, communication: 0 })
  }

  return (
    <section className="card interview">
      <div className="row between wrap">
        <span className="muted small">{title} · question {idx + 1} of {items.length} · {item.topic}</span>
        <span className={`chip lvl-${item.q.level}`}>{item.q.level}</span>
      </div>
      <h2 className="question">{item.q.q}</h2>
      <textarea rows={8} value={answer} onChange={(e) => setAnswer(e.target.value)} disabled={phase !== 'answer'} placeholder="Answer as you would out loud: structure first, then detail, then trade-offs." aria-label="Your answer" />
      {phase === 'answer' && <button disabled={answer.trim().length < 30} onClick={toFollowUp}>Submit answer</button>}

      {(phase === 'followup' || ((phase === 'review' || phase === 'saved') && followQ)) && (
        <div className="followup">
          <p><strong>Interviewer:</strong> {followQ}</p>
          <textarea rows={5} value={followA} onChange={(e) => setFollowA(e.target.value)} disabled={phase !== 'followup'} aria-label="Follow-up answer" />
          {phase === 'followup' && <button disabled={followA.trim().length < 20} onClick={() => setPhase('review')}>Submit follow-up</button>}
        </div>
      )}

      {(phase === 'review' || phase === 'saved') && (
        <div className="review">
          {state.apiKey && phase === 'review' && (
            <div className="row gap">
              <button className="ghost" onClick={askAi} disabled={aiBusy}>{aiBusy ? 'Grading…' : ai ? 'Grade again with Claude' : 'Grade with Claude'}</button>
              <span className="muted small">Sends the question, rubric and your answers to the Claude API with your key.</span>
            </div>
          )}
          {aiErr && <div className="banner bad">{aiErr}</div>}
          {ai && (
            <div className="banner info">
              <p><strong>Claude's feedback.</strong> {ai.feedback}</p>
              {ai.followUp && <p className="small"><strong>Next question it would ask:</strong> {ai.followUp}</p>}
            </div>
          )}
          <h3>Key points: tick the ones you covered</h3>
          <ul className="keypoints">
            {item.q.keyPoints.map((k, i) => (
              <li key={i}><label className="check"><input type="checkbox" checked={!!covered[i]} disabled={phase === 'saved'} onChange={(e) => { const on = e.target.checked; setCovered((c) => ({ ...c, [i]: on })) }} /><span>{k}</span></label></li>
            ))}
          </ul>
          <details open>
            <summary>Strong answer</summary>
            <div className="prose"><Markdown>{item.q.strongAnswer}</Markdown></div>
          </details>
          <details>
            <summary>Common mistakes</summary>
            <ul>{item.q.mistakes.map((m) => <li key={m}>{m}</li>)}</ul>
          </details>
          <h3>Score yourself</h3>
          <div className="scores">
            {dims.map((d) => (
              <div key={d.key} className="score-row">
                <div><strong>{d.label}</strong><div className="muted small">{d.hint}</div></div>
                <div className="seg" role="radiogroup" aria-label={d.label}>
                  {[1, 2, 3, 4].map((v) => (
                    <button key={v} role="radio" aria-checked={scores[d.key] === v} className={scores[d.key] === v ? 'on' : ''} disabled={phase === 'saved'} onClick={() => setScores((s) => ({ ...s, [d.key]: v }))} title={levelText[v]}>{v}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {phase === 'review' && <button disabled={!complete} onClick={save}>Save score</button>}
          {phase === 'saved' && (
            <div className="row gap">
              <span className={avg(scores) < WEAK ? 'banner warn' : 'banner ok'}>Average {avg(scores).toFixed(2)} / 4{avg(scores) < WEAK ? ' · added to revision queue' : ''}</span>
              <button onClick={next}>{idx + 1 < items.length ? 'Next question' : 'Finish'}</button>
            </div>
          )}
        </div>
      )}
      <p><button className="ghost small" onClick={onExit}>End session</button></p>
    </section>
  )
}

export function InterviewPage() {
  const { state, update } = useProgress()
  const [params, setParams] = useSearchParams()
  const [session, setSession] = useState<{ title: string; items: Item[] } | null>(null)
  const [keyDraft, setKeyDraft] = useState('')
  const deepLink = params.get('q')

  const stats = useMemo(() => areas.map((a) => {
    const ids = new Set(allItems.filter((i) => i.area === a.id).map((i) => i.q.id))
    const recs = state.interviews.filter((r) => ids.has(r.questionId))
    const mean = recs.length ? recs.reduce((s, r) => s + avg(r.scores), 0) / recs.length : 0
    return { ...a, count: ids.size, answered: recs.length, mean }
  }), [state.interviews])

  if (deepLink && !session) {
    const it = allItems.find((i) => i.q.id === deepLink)
    if (it) {
      setSession({ title: 'Single question', items: [it] })
      setParams({}, { replace: true })
    }
  }

  function startArea(id: string) {
    const items = allItems.filter((i) => i.area === id)
    const order = { 'warm-up': 0, core: 1, deep: 2 }
    setSession({ title: areas.find((a) => a.id === id)!.label, items: shuffle(items).sort((x, y) => order[x.q.level] - order[y.q.level]).slice(0, 6) })
  }

  const areaLink = params.get('area')
  const mockLink = params.get('mock')
  if (!session && (areaLink || mockLink)) {
    if (mockLink) setSession({ title: mockLink === 'checkpoint' ? 'Checkpoint mock: Kafka and CDC' : 'Full mock interview', items: mockLink === 'checkpoint' ? buildCheckpoint() : buildMock() })
    else if (areas.some((a) => a.id === areaLink)) startArea(areaLink!)
    setParams({}, { replace: true })
  }

  if (session) return <div className="page"><Session items={session.items} title={session.title} onExit={() => setSession(null)} /></div>


  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Interview center</h1>
          <p className="muted">One question at a time. Answer, take a follow-up, then compare with the rubric and score six dimensions from 1 to 4. Answers that average under {WEAK} go to the revision queue. {allItems.length} questions across {areas.length} areas.</p>
        </div>
        <button onClick={() => setSession({ title: 'Full mock interview', items: buildMock() })} disabled={allItems.length === 0}>Start full mock ({MOCK_SIZE} questions)</button>
      </header>
      <div className="cards">
        {stats.map((a) => (
          <button key={a.id} className="card link-card left" onClick={() => startArea(a.id)} disabled={a.count === 0}>
            <h3>{a.label}</h3>
            <p className="muted small">{a.count} questions · {a.answered} answered{a.answered ? ` · avg ${a.mean.toFixed(1)}/4` : ''}</p>
            {a.answered > 0 && <div className="bar"><i style={{ width: `${(a.mean / 4) * 100}%` }} className={a.mean >= 3 ? 'ok' : ''} /></div>}
          </button>
        ))}
      </div>
      <section className="card">
        <h2>Optional: AI interviewer</h2>
        <p className="small">Rubric mode works offline and needs nothing else. If you add your own Anthropic API key, each answer can also be graded by Claude (claude-opus-5-5) against the same rubric. The key stays in this browser's localStorage and is sent only to api.anthropic.com. Anyone with access to this browser profile can read it, so use a key with a low spend limit and remove it when you are done.</p>
        {state.apiKey ? (
          <div className="row gap"><span className="status st-completed">Key saved</span><button className="ghost small" onClick={() => update((s) => ({ ...s, apiKey: '' }))}>Remove key</button></div>
        ) : (
          <div className="row gap wrap">
            <input type="password" className="grow" placeholder="sk-ant-…" value={keyDraft} onChange={(e) => setKeyDraft(e.target.value)} aria-label="Anthropic API key" autoComplete="off" />
            <button className="ghost" disabled={!keyDraft.startsWith('sk-')} onClick={() => { update((s) => ({ ...s, apiKey: keyDraft.trim() })); setKeyDraft('') }}>Save key</button>
          </div>
        )}
      </section>
      <section className="card">
        <h2>History</h2>
        {state.interviews.length === 0 ? <p className="muted">No answers yet.</p> : (
          <ul className="list">
            {[...state.interviews].reverse().slice(0, 30).map((r) => (
              <li key={r.id}>
                <div className="row between wrap"><strong>{r.question}</strong><span className={avg(r.scores) < WEAK ? 'status st-review' : 'status st-completed'}>{avg(r.scores).toFixed(1)}/4</span></div>
                <div className="muted small">{r.topic} · {r.at.slice(0, 10)} · {r.covered}/{r.total} key points · {r.mode}</div>
                {r.feedback && <div className="small">{r.feedback}</div>}
              </li>
            ))}
          </ul>
        )}
        <p className="small muted">Weak areas also show on the <Link to="/">dashboard</Link>.</p>
      </section>
    </div>
  )
}
