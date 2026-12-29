import { useState } from 'react'
import type { LessonVisual } from '../types'
import { Icon } from './Icons'

export function BigPicture({ v }: { v: LessonVisual }) {
  return (
    <section className="vis" id="big-picture">
      <h2 className="vis-title"><span className="vis-ico"><Icon name="target" /></span>The big picture</h2>
      <p className="vis-sub">Why this exists, and what problem it solves.</p>

      <div className="why-row">
        <div className="why-card bad">
          <span className="why-tag"><Icon name="x" size={16} />Without it</span>
          <p>{v.why.problem}</p>
        </div>
        <span className="why-arrow" aria-hidden>→</span>
        <div className="why-card good">
          <span className="why-tag"><Icon name="check" size={16} />With it</span>
          <p>{v.why.fix}</p>
        </div>
      </div>

      <div className="use-row">
        <span className="use-label">Used for</span>
        {v.why.useWhen.map((u) => <span key={u} className="use-chip">{u}</span>)}
      </div>

      <figure className="flow">
        <figcaption>{v.picture.title}</figcaption>
        <ol className="flow-steps" style={{ ['--n' as string]: v.picture.steps.length }}>
          {v.picture.steps.map((s, i) => (
            <li key={s.label} className="flow-step" style={{ ['--i' as string]: i }}>
              <span className="flow-node"><Icon name={s.icon} size={22} /><b>{i + 1}</b></span>
              <strong>{s.label}</strong>
              <span>{s.note}</span>
            </li>
          ))}
        </ol>
      </figure>

      <div className="analogy">
        <span className="analogy-art" aria-hidden><Icon name={v.analogy.icon} size={34} /></span>
        <div>
          <span className="analogy-tag"><Icon name="bulb" size={14} />Picture it</span>
          <h3>{v.analogy.title}</h3>
          <p>{v.analogy.text}</p>
        </div>
      </div>
    </section>
  )
}

export function CheatSheet({ v }: { v: LessonVisual }) {
  const [shown, setShown] = useState<Set<number>>(new Set())
  const all = shown.size === v.cheat.length
  const flip = (i: number) =>
    setShown((s) => {
      const n = new Set(s)
      if (n.has(i)) n.delete(i)
      else n.add(i)
      return n
    })
  return (
    <section className="vis cheat" id="cheat-sheet">
      <div className="cheat-head">
        <div>
          <h2 className="vis-title"><span className="vis-ico"><Icon name="interview" /></span>Interview cheat sheet</h2>
          <p className="vis-sub">Say the answer out loud first, then open the card to check.</p>
        </div>
        <button className="ghost small" onClick={() => setShown(all ? new Set() : new Set(v.cheat.map((_, i) => i)))}>
          {all ? 'Hide all answers' : 'Show all answers'}
        </button>
      </div>
      <div className="remember"><Icon name="bulb" size={18} /><span><b>Remember:</b> {v.remember}</span></div>
      <ol className="cheat-list">
        {v.cheat.map((c, i) => (
          <li key={c.q} className={shown.has(i) ? 'cheat-card open' : 'cheat-card'}>
            <button className="cheat-q" onClick={() => flip(i)} aria-expanded={shown.has(i)}>
              <span className="cheat-n">{i + 1}</span>
              <span className="grow">{c.q}</span>
              <span className="cheat-hint">{shown.has(i) ? 'Hide' : 'Answer'}</span>
            </button>
            <div className="cheat-a"><div><p>{c.a}</p></div></div>
          </li>
        ))}
      </ol>
    </section>
  )
}
