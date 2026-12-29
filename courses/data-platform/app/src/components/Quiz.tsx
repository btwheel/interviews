import { useState } from 'react'
import type { QuizQuestion, RoadmapNode } from '../types'
import { lessonProgress, useProgress, type RevisionItem } from '../store/progress'
import { threshold } from '../lib/mastery'

const DRAW = 5

function draw(pool: QuizQuestion[], lastIds: string[]) {
  const shuffled = [...pool].sort(() => Math.random() - 0.5)
  const fresh = shuffled.filter((q) => !lastIds.includes(q.id))
  const seen = shuffled.filter((q) => lastIds.includes(q.id))
  return [...fresh, ...seen].slice(0, Math.min(DRAW, pool.length))
}

export function Quiz({ node, pool }: { node: RoadmapNode; pool: QuizQuestion[] }) {
  const { state, update } = useProgress()
  const progress = lessonProgress(state, node.id)
  const last = progress.attempts.at(-1)
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null)
  const [picked, setPicked] = useState<Record<string, number>>({})
  const [result, setResult] = useState<{ score: number; wrong: QuizQuestion[] } | null>(null)
  const need = threshold(node)

  if (pool.length === 0) return null

  const start = () => {
    setQuestions(draw(pool, last?.questionIds ?? []))
    setPicked({})
    setResult(null)
  }

  const submit = () => {
    if (!questions) return
    const wrong = questions.filter((q) => picked[q.id] !== q.answer)
    const score = Math.round(((questions.length - wrong.length) / questions.length) * 100)
    const rightConcepts = new Set(questions.filter((q) => picked[q.id] === q.answer).map((q) => q.concept))
    const now = new Date().toISOString()
    update((s) => {
      const p = lessonProgress(s, node.id)
      const open = s.revision.filter((r) => !r.done && r.lessonId === node.id).map((r) => r.concept)
      const added: RevisionItem[] = wrong
        .filter((q) => !open.includes(q.concept))
        .map((q) => ({
          id: `${node.id}:${q.concept}:${Date.now()}`,
          lessonId: node.id,
          concept: q.concept,
          reason: `Missed in knowledge check: "${q.q.slice(0, 90)}${q.q.length > 90 ? '…' : ''}"`,
          exercise: `Re-read the part of "${node.title}" about ${q.concept}. Write a three-sentence explanation of it in the lesson notes, with one concrete example. Then retake the check: it draws questions you have not just seen.`,
          createdAt: now,
          done: false,
        }))
      const revision = s.revision.map((r) => (r.lessonId === node.id && !r.done && rightConcepts.has(r.concept) ? { ...r, done: true } : r))
      return {
        ...s,
        current: node.id,
        revision: [...revision, ...added],
        lessons: { ...s.lessons, [node.id]: { ...p, attempts: [...p.attempts, { at: now, score, questionIds: questions.map((q) => q.id), wrongConcepts: wrong.map((q) => q.concept) }] } },
      }
    })
    setResult({ score, wrong })
  }

  return (
    <section className="card quiz" id="knowledge-check">
      <div className="row between">
        <h2>Knowledge check</h2>
        <span className="muted small">
          Pass mark {need}% · {pool.length} questions in pool, {Math.min(DRAW, pool.length)} per attempt
          {progress.attempts.length > 0 && ` · best ${Math.max(...progress.attempts.map((a) => a.score))}%`}
        </span>
      </div>
      {!questions && (
        <button className="primary" onClick={start}>{progress.attempts.length ? 'Retake with different questions' : 'Start knowledge check'}</button>
      )}
      {questions && (
        <ol className="quiz-list">
          {questions.map((q) => (
            <li key={q.id}>
              <p className="quiz-q">{q.q}</p>
              <div className="options">
                {q.options.map((o, i) => {
                  const chosen = picked[q.id] === i
                  const cls = result ? (i === q.answer ? 'opt right' : chosen ? 'opt wrong' : 'opt') : chosen ? 'opt chosen' : 'opt'
                  return (
                    <button key={i} className={cls} disabled={!!result} onClick={() => setPicked((p) => ({ ...p, [q.id]: i }))}>
                      <span className="opt-letter">{'ABCD'[i]}</span>
                      {o}
                    </button>
                  )
                })}
              </div>
              {result && <p className={picked[q.id] === q.answer ? 'explain ok' : 'explain bad'}>{q.explain}</p>}
            </li>
          ))}
        </ol>
      )}
      {questions && !result && (
        <button className="primary" disabled={Object.keys(picked).length < questions.length} onClick={submit}>Submit answers</button>
      )}
      {result && (
        <div className={result.score >= need ? 'banner ok' : 'banner bad'}>
          <strong>{result.score}%</strong>{' '}
          {result.score >= need
            ? 'Passed.'
            : `Below ${need}%. Added ${result.wrong.length} concept${result.wrong.length === 1 ? '' : 's'} to your revision queue: ${[...new Set(result.wrong.map((w) => w.concept))].join(', ')}.`}
          <button className="ghost" onClick={start}>New attempt</button>
        </div>
      )}
    </section>
  )
}
