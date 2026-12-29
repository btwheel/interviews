import { useId, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cap } from '../track'
import { t } from '../i18n'
import { detail, entryOf, fold, isKnown, knownTerms, label, setKnown, tokens, type Entry } from '../words'
import { useProgress } from '../progress'
import type { Keyword } from '../types'
import { CopyButton, Inline } from './Bits'
import { Icon } from './Icon'

function Marked({ text, find }: { text: string; find: string[] }) {
  const chars = Array.from(text),
    folded = ` ${fold(text)}`
  const spans = find
    .flatMap((w) => {
      const at: [number, number][] = []
      for (let i = folded.indexOf(` ${w}`); i >= 0; i = folded.indexOf(` ${w}`, i + 1)) at.push([i, i + w.length])
      return at
    })
    .sort((a, b) => a[0] - b[0] || b[1] - a[1])
  const out: ReactNode[] = []
  let end = 0
  for (const [from, to] of spans) {
    if (from < end) continue
    out.push(chars.slice(end, from).join(''), <mark key={from}>{chars.slice(from, to).join('')}</mark>)
    end = to
  }
  return (
    <>
      {out}
      {chars.slice(end).join('')}
    </>
  )
}

const Text = ({ text, find }: { text: string; find: string[] }) => (
  <>
    {text
      .split(/(`[^`]+`)/g)
      .map((p, i) => (i % 2 ? <code key={i}>{p.slice(1, -1)}</code> : <Marked key={i} text={p} find={find} />))}
  </>
)

function Detail({ e }: { e: Entry }) {
  const { questions, related } = useMemo(() => detail(e), [e])
  return (
    <div className="word-more">
      <p className="word-say">
        <Icon name="mic" size={17} />
        <span>
          “<Inline>{e.uses[0].say}</Inline>”
        </span>
      </p>
      <h4>{t('Where you meet it')}</h4>
      <ul className="word-uses">
        {e.uses.map((u) => (
          <li key={u.known}>
            <Link to={u.module ? `/m/${u.module.id}` : `/sector?sector=${u.sector!.id}`}>
              {u.module?.title ?? t('{sector} sector', { sector: u.sector!.title })}
            </Link>
            {e.uses.length > 1 && (
              <span>
                <Inline>{u.meaning}</Inline>
              </span>
            )}
          </li>
        ))}
      </ul>
      {questions.length > 0 && (
        <>
          <h4>{t('Questions that use it')}</h4>
          <ul className="word-uses">
            {questions.map((q) => (
              <li key={q.q}>
                <Link to={q.to}>
                  <Inline>{q.q}</Inline>
                </Link>
                <small>{cap(q.level)}</small>
              </li>
            ))}
          </ul>
        </>
      )}
      {related.length > 0 && (
        <>
          <h4>{t('Close to it')}</h4>
          <p className="chips">
            {related.map((x) => (
              <Link key={x.slug} className="chip" to={`/words?w=${x.slug}`}>
                {x.term}
              </Link>
            ))}
          </p>
        </>
      )}
      <p className="word-foot">
        {e.names.length > 0 && <span>{t('Also found by: {names}', { names: e.names.join(', ') })}</span>}
        <CopyButton
          className="link-btn"
          label={t('Copy link')}
          text={`${location.origin}${location.pathname}#/words?w=${e.slug}`}
        />
      </p>
    </div>
  )
}

const none: string[] = []

export function WordRow({
  e,
  open,
  onToggle,
  query = '',
  tag,
}: {
  e: Entry
  open: boolean
  onToggle: () => void
  query?: string
  tag?: boolean
}) {
  const [{ known }, update] = useProgress()
  const id = useId(),
    on = isKnown(e, knownTerms(known))
  const find = query ? tokens(query) : none
  return (
    <li className={open ? 'word open' : 'word'} data-word={e.slug}>
      <div className="word-line">
        <button className="word-main" aria-expanded={open} aria-controls={id} onClick={onToggle}>
          <strong>
            <Marked text={e.term} find={find} />
            {tag && <small>{label(e.category)}</small>}
          </strong>
          <span>
            <Text text={e.uses[0].meaning} find={find} />
          </span>
        </button>
        <button
          className={on ? 'state on' : 'state'}
          aria-pressed={on}
          aria-label={t('I know {term}', { term: e.term })}
          title={on ? t('Known') : t('Mark as known')}
          onClick={() => update((p) => ({ known: setKnown(p.known, e, !on) }))}
        >
          <Icon name="check" size={14} />
        </button>
      </div>
      <div id={id} hidden={!open}>
        {open && <Detail e={e} />}
      </div>
    </li>
  )
}

// The word may live in several modules. This page shows its own meaning first.
export function WordList({ keywords }: { keywords: Keyword[] }) {
  const [open, setOpen] = useState<string>()
  return (
    <>
      <ul className="word-list">
        {keywords.map((k) => {
          const e = entryOf(k.term)!
          const own = {
            ...e,
            term: k.term,
            uses: [...e.uses].sort((a, b) => +(b.meaning === k.meaning) - +(a.meaning === k.meaning)),
          }
          return (
            <WordRow
              key={k.term}
              e={own}
              open={open === k.term}
              onToggle={() => setOpen(open === k.term ? undefined : k.term)}
            />
          )
        })}
      </ul>
      <p>
        <Link to="/words">{t('Open the full word index')}</Link>
      </p>
    </>
  )
}
