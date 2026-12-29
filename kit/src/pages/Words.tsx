import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { Head, Inline } from '../components/Bits'
import { Icon } from '../components/Icon'
import { WordRow } from '../components/Word'
import { useProgress } from '../progress'
import { modules, sectors } from '../track'
import { entries, fold, isKnown, knownTerms, label, search, setKnown, used, type Entry } from '../words'
import { lang, t } from '../i18n'

function Cards({ list }: { list: Entry[] }) {
  const [{ known }, update] = useProgress()
  const [queue, setQueue] = useState(() => {
    const terms = knownTerms(known)
    return list.filter((e) => !isKnown(e, terms)).sort(() => Math.random() - 0.5)
  })
  const [flipped, setFlipped] = useState(false)
  const e = queue[0]
  if (!e)
    return (
      <div className="flash">
        <h2>{t('You know every word here.')}</h2>
        <button
          className="btn"
          onClick={() => {
            update((p) => ({ known: list.reduce((all, x) => setKnown(all, x, false), p.known) }))
            setQueue([...list])
          }}
        >
          {t('Start again')}
        </button>
      </div>
    )
  const answer = (ok: boolean) => {
    if (ok) update((p) => ({ known: setKnown(p.known, e, true) }))
    setQueue((q) => (ok ? q.slice(1) : [...q.slice(1), e]))
    setFlipped(false)
  }
  return (
    <div className="flash">
      <p className="muted small">
        {label(e.category)} · {t('{n} left', { n: queue.length })}
      </p>
      <h2>{e.term}</h2>
      {flipped ? (
        <>
          <p>
            <Inline>{e.uses[0].meaning}</Inline>
          </p>
          <p className="word-say">
            <Icon name="mic" size={17} />
            <span>
              “<Inline>{e.uses[0].say}</Inline>”
            </span>
          </p>
          <div className="actions">
            <button className="btn primary" onClick={() => answer(true)}>
              {t('I knew it')}
            </button>
            <button className="btn" onClick={() => answer(false)}>
              {t('Show it again later')}
            </button>
          </div>
        </>
      ) : (
        <>
          <p>{t('Say what it means, then use it in a sentence.')}</p>
          <div className="actions">
            <button className="btn primary" onClick={() => setFlipped(true)}>
              {t('Show the meaning')}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

interface Group {
  id: string
  title: string
  icon?: string
  list: Entry[]
}
const letterOf = (e: Entry) => {
  const c = fold(e.term)[0].toUpperCase()
  return /[A-Z]/.test(c) ? c : '0–9'
}
const groupers: Record<string, (list: Entry[]) => Group[]> = {
  category: (list) =>
    used.map((c) => ({ id: c.id, title: label(c), icon: c.icon, list: list.filter((e) => e.category === c) })),
  az: (list) =>
    [...new Set(list.map(letterOf))].map((id) => ({ id, title: id, list: list.filter((e) => letterOf(e) === id) })),
  module: (list) => [
    ...modules.map((m) => ({
      id: m.id,
      title: m.title,
      icon: 'book',
      list: list.filter((e) => e.uses.some((u) => u.module === m)),
    })),
    ...sectors.map((s) => ({
      id: s.id,
      title: t('{sector} sector', { sector: s.title }),
      icon: 'app',
      list: list.filter((e) => e.uses.some((u) => u.sector === s)),
    })),
  ],
}

export function Words() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const [{ known }] = useProgress()
  const [q, setQ] = useState(params.get('q') ?? '')
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set())
  const input = useRef<HTMLInputElement>(null),
    list = useRef<HTMLDivElement>(null)
  const wanted = params.get('w'),
    cat = params.get('cat'),
    view = params.get('view') ?? 'category',
    show = params.get('show') ?? 'all'
  const cards = view === 'cards'

  // A link to one word clears the filters, opens the word and brings it into view.
  const write = (next: Record<string, string | null>) =>
    setParams(
      (p) => {
        p.delete('w')
        for (const [k, v] of Object.entries(next))
          if (v) p.set(k, v)
          else p.delete(k)
        return p
      },
      { replace: true },
    )
  useEffect(() => {
    if (!wanted) return
    setQ('')
    setOpen((s) => new Set(s).add(wanted))
    const frame = requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        list.current?.querySelector(`[data-word="${CSS.escape(wanted)}"]`)?.scrollIntoView({ block: 'center' }),
      ),
    )
    return () => cancelAnimationFrame(frame)
  }, [wanted, location.key])
  useEffect(() => {
    if (q === (params.get('q') ?? '')) return
    const timer = setTimeout(() => write({ q: q || null }), 350)
    return () => clearTimeout(timer)
  }, [q, params])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key !== '/' ||
        e.metaKey ||
        e.ctrlKey ||
        (e.target as HTMLElement).closest('input, textarea, select, [contenteditable]')
      )
        return
      e.preventDefault()
      input.current?.focus()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  const query = useDeferredValue(q)
  const found = useMemo(() => search(query), [query])
  const terms = knownTerms(known),
    knownCount = entries.filter((e) => isKnown(e, terms)).length
  const kept = found.hits.filter((e) => show === 'all' || isKnown(e, terms) === (show === 'known'))
  const shown = cat ? kept.filter((e) => e.category.id === cat) : kept
  const searching = query.trim() !== ''
  const groups = searching ? [] : (groupers[view] ?? groupers.category)(shown).filter((g) => g.list.length)
  const flip = (slug: string) =>
    setOpen((s) => {
      const next = new Set(s)
      if (!next.delete(slug)) next.add(slug)
      return next
    })
  const row = (e: Entry, tag: boolean) => (
    <WordRow key={e.slug} e={e} open={open.has(e.slug)} onToggle={() => flip(e.slug)} query={query} tag={tag} />
  )
  const jump = (id: string) => document.getElementById(`g-${id}`)?.scrollIntoView()

  return (
    <div className="index">
      <Head eyebrow={t('{n} terms, {c} categories', { n: entries.length, c: used.length })} title={t('Word index')}>
        {t('Every keyword of this interview in one place, with a sentence you can say in the interview.')}
      </Head>

      <div className="index-bar">
        <label className="index-find">
          <span className="sr">{t('Find a word')}</span>
          <Icon name="search" size={19} />
          <input
            ref={input}
            type="search"
            value={q}
            placeholder={t('Term, abbreviation or meaning')}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setQ('')
              if (e.key === 'Enter' && shown[0]) setOpen((s) => new Set(s).add(shown[0].slug))
            }}
          />
          <kbd>/</kbd>
        </label>
        <div className="index-tools">
          <div className="seg" role="group" aria-label={t('View')}>
            {(
              [
                ['category', t('Categories')],
                ['az', t('A to Z')],
                ['module', t('Modules')],
                ['cards', t('Flashcards')],
              ] as const
            ).map(([id, name]) => (
              <button
                key={id}
                aria-pressed={view === id}
                onClick={() => write({ view: id === 'category' ? null : id })}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="seg" role="group" aria-label={t('Show')}>
            {(
              [
                ['all', t('All'), entries.length],
                ['learn', t('To learn'), entries.length - knownCount],
                ['known', t('Known'), knownCount],
              ] as const
            ).map(([id, name, n]) => (
              <button key={id} aria-pressed={show === id} onClick={() => write({ show: id === 'all' ? null : id })}>
                {name} <small>{n}</small>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="index-grid">
        <nav className="index-cats" aria-label={t('Categories')}>
          <button aria-pressed={!cat} onClick={() => write({ cat: null })}>
            <Icon name="layers" size={17} />
            <span>{t('All categories')}</span>
            <small>{kept.length}</small>
          </button>
          {used.map((c) => {
            const n = kept.filter((e) => e.category === c).length
            return (
              <button
                key={c.id}
                aria-pressed={cat === c.id}
                disabled={!n && cat !== c.id}
                onClick={() => write({ cat: cat === c.id ? null : c.id })}
              >
                <Icon name={c.icon} size={17} />
                <span>{label(c)}</span>
                <small>{n}</small>
              </button>
            )
          })}
        </nav>
        <div className="index-list" ref={list}>
          <p className="sr" role="status">
            {searching ? t('{n} results', { n: shown.length }) : ''}
          </p>
          {found.close && <p className="muted">{t('Nothing is spelled “{q}”. These are close:', { q: query })}</p>}
          {!shown.length && (
            <div className="blank">
              <h2>{searching ? t('No word matches “{q}”.', { q: query }) : t('No words here yet.')}</h2>
              <button
                className="btn"
                onClick={() => {
                  setQ('')
                  write({ q: null, cat: null, show: null })
                }}
              >
                {t('Show every word')}
              </button>
            </div>
          )}
          {cards ? (
            shown.length > 0 && <Cards key={`${cat}${show}${query}`} list={shown} />
          ) : (
            <>
              {searching && shown.length > 0 && <ul className="word-list">{shown.map((e) => row(e, true))}</ul>}
              {view === 'az' && !searching && (
                <nav className="letters" aria-label={t('Letters')}>
                  {groups.map((g) => (
                    <button key={g.id} onClick={() => jump(g.id)}>
                      {g.id}
                    </button>
                  ))}
                </nav>
              )}
              {groups.map((g) => (
                <section key={g.id} id={`g-${g.id}`} className="word-group">
                  <h2 lang={lang}>
                    {g.icon && (
                      <span className="tile">
                        <Icon name={g.icon} size={18} />
                      </span>
                    )}
                    {g.title}
                    <small>
                      {t('{k} of {n} known', { k: g.list.filter((e) => isKnown(e, terms)).length, n: g.list.length })}
                    </small>
                  </h2>
                  <ul className="word-list">{g.list.map((e) => row(e, view !== 'category'))}</ul>
                </section>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
