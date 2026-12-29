import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { titleOf } from '../track'
import { t } from '../i18n'
import { CopyButton } from './Markdown'

export { CopyButton, Markdown, slugify } from './Markdown'

export function Prompt({ text, label = t('Copy prompt') }: { text: string; label?: string }) {
  const parts = text.split(/(\[[^\]\n]+\]|<[A-Z]\w+>)/g)
  return (
    <figure className="prompt">
      <pre>{parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p))}</pre>
      <figcaption>
        {parts.length > 1 ? <span>{t('Replace the marked parts with your own.')}</span> : <span />}
        <CopyButton text={text} label={label} />
      </figcaption>
    </figure>
  )
}

export const Inline = ({ children }: { children: string }) => (
  <>{children.split(/(`[^`]+`)/g).map((p, i) => (i % 2 ? <code key={i}>{p.slice(1, -1)}</code> : p))}</>
)

export const List = ({ items, kind = '' }: { items: string[]; kind?: string }) => (
  <ul className={`list ${kind}`}>
    {items.map((x) => (
      <li key={x}>
        <Inline>{x}</Inline>
      </li>
    ))}
  </ul>
)

export const Head = ({ title, eyebrow, children }: { title: string; eyebrow?: string; children?: ReactNode }) => (
  <header className="page-head">
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <h1>{title}</h1>
    {children && <p>{children}</p>}
  </header>
)

export const ModuleLinks = ({ ids }: { ids: string[] }) => (
  <span className="mod-links">
    {ids.map((id) => (
      <Link key={id} to={`/m/${id}`}>
        {titleOf(id)}
      </Link>
    ))}
  </span>
)

export const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer">
    {children}
  </a>
)
