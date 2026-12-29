import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { modules, sectors, sims } from '../track'
import { fold, label, search, tokens } from '../words'
import { t } from '../i18n'
import { Icon } from './Icon'

interface Hit {
  to: string
  title: string
  note: string
  icon: string
}
const pages: Hit[] = [
  ...modules.map((m) => ({ to: `/m/${m.id}`, title: m.title, note: t('Module'), icon: 'book' })),
  ...sims.map((s) => ({ to: `/sim/${s.id}`, title: s.title, note: t('Simulation'), icon: 'play' })),
  ...sectors.map((s) => ({ to: `/sector?sector=${s.id}`, title: s.title, note: t('Your sector'), icon: 'app' })),
]
const questions: Hit[] = modules.flatMap((m) =>
  m.questions.map((q) => ({ to: `/m/${m.id}/practice`, title: q.q.replaceAll('`', ''), note: m.title, icon: 'mic' })),
)
const has = (words: string[]) => (h: Hit) => {
  const text = ` ${fold(`${h.title} ${h.to}`)}`
  return words.every((w) => text.includes(` ${w}`))
}

function find(query: string): Hit[] {
  const words = tokens(query)
  if (!words.length) return pages.slice(0, 8)
  return [
    ...pages.filter(has(words)).slice(0, 5),
    ...search(query)
      .hits.slice(0, 8)
      .map((e) => ({ to: `/words?w=${e.slug}`, title: e.term, note: label(e.category), icon: e.category.icon })),
    ...questions.filter(has(words)).slice(0, 5),
  ]
}

export function Search() {
  const dialog = useRef<HTMLDialogElement>(null),
    list = useRef<HTMLUListElement>(null)
  const [q, setQ] = useState(''),
    [at, setAt] = useState(0)
  const go = useNavigate()
  const hits = useMemo(() => find(q), [q])
  const show = () => {
    setQ('')
    setAt(0)
    dialog.current?.showModal()
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey) && !document.querySelector('.desk')) {
        e.preventDefault()
        if (dialog.current?.open) dialog.current.close()
        else show()
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => {
    list.current?.children[at]?.scrollIntoView({ block: 'nearest' })
  }, [at])
  const pick = (h?: Hit) => {
    if (!h) return
    dialog.current?.close()
    go(h.to)
  }
  return (
    <>
      <button className="find-btn" onClick={show}>
        <Icon name="search" size={16} />
        <span>{t('Search this interview')}</span>
        <kbd>{/Mac|iP/.test(navigator.platform) ? '⌘K' : 'Ctrl K'}</kbd>
      </button>
      <dialog
        ref={dialog}
        className="palette"
        aria-label={t('Search this interview')}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <div>
          <label>
            <Icon name="search" size={19} />
            <span className="sr">{t('Search this interview')}</span>
            <input
              autoFocus
              role="combobox"
              aria-expanded
              aria-controls="palette-list"
              aria-activedescendant={hits.length ? `hit-${at}` : undefined}
              value={q}
              placeholder={t('Modules, words, questions, simulations')}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => {
                setQ(e.target.value)
                setAt(0)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  pick(hits[at])
                }
                const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
                if (step && hits.length) {
                  e.preventDefault()
                  setAt((at + step + hits.length) % hits.length)
                }
              }}
            />
          </label>
          <ul id="palette-list" role="listbox" ref={list}>
            {hits.map((h, i) => (
              <li
                key={`${h.to}${h.title}`}
                id={`hit-${i}`}
                role="option"
                aria-selected={i === at}
                onPointerMove={() => setAt(i)}
                onClick={() => pick(h)}
              >
                <span className="tile">
                  <Icon name={h.icon} size={17} />
                </span>
                <b>{h.title}</b>
                <small>{h.note}</small>
              </li>
            ))}
          </ul>
          {!hits.length && <p className="muted">{t('Nothing matches “{q}”.', { q })}</p>}
        </div>
      </dialog>
    </>
  )
}
