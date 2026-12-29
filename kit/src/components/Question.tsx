import { useEffect, useRef, useState } from 'react'
import { useChoice } from '../choice'
import { lang, speak, t } from '../i18n'
import { useProgress } from '../progress'
import { cap, track } from '../track'
import type { Question } from '../types'
import { CopyButton, Inline, List } from './Bits'
import { Icon } from './Icon'

export const coachPrompt = (
  q: Question,
) => `Act as an interviewer for the role "${track.title}". Be fair, direct and brief.

Question (${q.level} level): ${q.q}

You listen for: ${q.listening}
Red flags: ${q.redflags.join(' / ')}

1. Ask me the question and wait for my answer.
2. Ask two follow-up questions that depend on what I said. Examples: ${q.followups.join(' / ')}
3. Then judge my answers: what was strong (quote my words), what was missing, what was wrong, and a hiring signal from 1 to 4 with one reason.
4. Tell me the one thing to study next.

Do not show a model answer before I have answered. Do not praise a vague answer. If you are not sure about a technical fact, say so.${speak}`

export function Answer({ q }: { q: Question }) {
  return (
    <div className="answer">
      <div className="answer-main">
        <h4>{t('Sample answer')}</h4>
        <blockquote className="spoken">
          <Inline>{q.answer}</Inline>
        </blockquote>
        <h4>{t('Likely follow-ups')}</h4>
        <ul className="asks">
          {q.followups.map((f) => (
            <li key={f}>
              <Icon name="comment" size={17} />
              <span>
                <Inline>{f}</Inline>
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="answer-side">
        <div className="ear">
          <h4>{t('They listen for')}</h4>
          <p>
            <Inline>{q.listening}</Inline>
          </p>
        </div>
        <div className="flags">
          <h4>{t('Red flags')}</h4>
          <List items={q.redflags} kind="bad" />
        </div>
      </div>
    </div>
  )
}

const marks = [t('I missed it'), t('Partly'), t('I said it')]
const time = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

// `id` with the position of a question is the key for its mark, so a mark survives a change of language.
export function Drill({ id, questions }: { id: string; questions: Question[] }) {
  const { level } = useChoice()
  const [{ said, drafts }, update] = useProgress()
  const order = questions
    .map((q, i) => ({ q, key: `${id}:${i}` }))
    .sort((a, b) => +(b.q.level === level) - +(a.q.level === level))
  const [at, setAt] = useState(0)
  const [open, setOpen] = useState(false)
  const [seconds, setSeconds] = useState<number>()
  const stage = useRef<HTMLHeadingElement>(null)
  const running = seconds !== undefined && !open
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setSeconds((s) => (s ?? 0) + 1), 1000)
    return () => clearInterval(timer)
  }, [running])
  const { q, key } = order[at]
  const go = (i: number) => {
    setAt(i)
    setOpen(false)
    setSeconds(undefined)
    stage.current?.focus({ preventScroll: true })
    stage.current?.closest('.drill')?.scrollIntoView({ block: 'start' })
  }
  return (
    <div className="drill">
      <ol className="drill-list" aria-label={t('Questions')}>
        {order.map((o, i) => (
          <li key={o.key}>
            <button aria-current={i === at ? 'step' : undefined} onClick={() => go(i)}>
              <span className={`drill-n s${said[o.key] ?? ''}`}>{i + 1}</span>
              <span>
                <Inline>{o.q.q}</Inline>
                <small>
                  {cap(o.q.level)}
                  {said[o.key] !== undefined && `, ${marks[said[o.key]].toLocaleLowerCase(lang)}`}
                </small>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="drill-stage">
        <header>
          <p>{t('Question {n} of {all}', { n: at + 1, all: order.length })}</p>
          <span className="level-tag">{cap(q.level)}</span>
          {seconds !== undefined && (
            <span className="drill-time" role="timer">
              {time(seconds)}
            </span>
          )}
        </header>
        <h3 ref={stage} tabIndex={-1}>
          <Inline>{q.q}</Inline>
        </h3>
        <label className="field">
          <span>{t('The points you will make')}</span>
          <textarea
            rows={4}
            value={drafts[key] ?? ''}
            placeholder={t('Three or four keywords are enough')}
            onChange={(e) => update((p) => ({ drafts: { ...p.drafts, [key]: e.target.value } }))}
          />
        </label>
        {!open ? (
          <>
            <p className="drill-tip">
              {running
                ? t('Speak as if someone is listening. Around two minutes is enough.')
                : t('Answer aloud first, then open the sample.')}
            </p>
            <div className="actions">
              {!running && (
                <button className="btn" onClick={() => setSeconds(0)}>
                  <Icon name="mic" size={18} />
                  {t('Start speaking')}
                </button>
              )}
              <button className="btn primary" onClick={() => setOpen(true)}>
                {t('Show the answer')}
              </button>
            </div>
          </>
        ) : (
          <div className="swap">
            <Answer q={q} />
            <div className="drill-mark" role="group" aria-label={t('How did it go?')}>
              <p>{t('How did it go?')}</p>
              <div className="seg">
                {marks.map((m, i) => (
                  <button
                    key={m}
                    aria-pressed={said[key] === i}
                    onClick={() => update((p) => ({ said: { ...p.said, [key]: i } }))}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div className="actions">
              {at < order.length - 1 && (
                <button className="btn primary" onClick={() => go(at + 1)}>
                  {t('Next question')}
                </button>
              )}
              <CopyButton
                className="btn"
                text={coachPrompt(q)}
                label={t('Copy an interviewer prompt for this question')}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
