import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { t } from '../i18n'

interface Entry {
  id: string
  title: string
}

// `view` names what is on the page. The outline reads the headings again when it changes.
export function Doc({
  view,
  style,
  head,
  children,
}: {
  view: string
  style?: CSSProperties
  head?: ReactNode
  children: ReactNode
}) {
  const body = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLElement>(null)
  const [entries, setEntries] = useState<Entry[]>([])
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const heads = [...body.current!.querySelectorAll<HTMLElement>('h2')]
    heads.forEach((h, i) => {
      h.id = `part-${i}`
    })
    setEntries(heads.map((h) => ({ id: h.id, title: h.textContent ?? '' })))
    let frame = 0
    const read = () => {
      frame = 0
      const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4
      setActive(
        (end ? heads.at(-1) : (heads.findLast((h) => h.getBoundingClientRect().top < 160) ?? heads[0]))?.id ?? '',
      )
      const box = body.current?.getBoundingClientRect()
      if (box && bar.current)
        bar.current.style.transform = `scaleX(${end ? 1 : Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight)))})`
    }
    const queue = () => {
      frame ||= requestAnimationFrame(read)
    }
    read()
    addEventListener('scroll', queue, { passive: true })
    return () => {
      removeEventListener('scroll', queue)
      cancelAnimationFrame(frame)
    }
  }, [view])

  const go = (id: string) => {
    setOpen(false)
    const h = document.getElementById(id)!
    h.tabIndex = -1
    h.focus({ preventScroll: true })
    h.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return (
    <article className="doc" style={style}>
      {head}
      <div className="doc-grid">
        <div className="doc-body" ref={body}>
          {children}
        </div>
        {entries.length > 3 && (
          <nav className={open ? 'outline open' : 'outline'} aria-label={t('On this page')}>
            <button className="outline-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
              <span>{t('On this page')}</span>
              <b>{entries.find((e) => e.id === active)?.title}</b>
            </button>
            <p className="outline-title">{t('On this page')}</p>
            <div className="outline-bar" aria-hidden>
              <i ref={bar} />
            </div>
            <ol>
              {entries.map((e) => (
                <li key={e.id}>
                  <button aria-current={e.id === active ? 'location' : undefined} onClick={() => go(e.id)}>
                    {e.title}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </div>
    </article>
  )
}
