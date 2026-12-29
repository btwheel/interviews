import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Children, isValidElement, type ReactNode } from 'react'
import { CodeBlock, Mermaid } from './Code'
import { slugify } from '../content'
import { remarkCallouts, remarkTerms } from '../lib/terms'
import { CalloutIcon } from './Tips'

const text = (node: ReactNode): string =>
  Children.toArray(node)
    .map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : isValidElement<{ children?: ReactNode }>(c) ? text(c.props.children) : ''))
    .join('')

const components: Components = {
  h2: ({ children }) => <h2 id={slugify(text(children))}>{children}</h2>,
  h3: ({ children }) => <h3 id={slugify(text(children))}>{children}</h3>,
  a: ({ href, children }) => (
    <a href={href} target={href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
      {children}
    </a>
  ),
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children, node: _node, ...rest }) => {
    const lang = /language-([\w-]+)/.exec(className ?? '')?.[1]
    const code = String(children)
    if (!lang && !code.includes('\n')) return <code className={'data-tip-term' in rest || 'data-tip-sql' in rest ? 'inline tip' : 'inline'} {...rest}>{children}</code>
    if (lang === 'mermaid') return <Mermaid chart={code.trim()} />
    return <CodeBlock code={code} lang={lang ?? 'plain'} />
  },
  aside: ({ children, node: _node, ...rest }) => {
    const p = rest as Record<string, string>
    return (
      <aside className={p.className}>
        <div className="callout-head"><CalloutIcon kind={p['data-kind']} />{p['data-title']}</div>
        <div className="callout-body">{children}</div>
      </aside>
    )
  },
  table: ({ children }) => (
    <div className="table-wrap">
      <table>{children}</table>
    </div>
  ),
}

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose">
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkCallouts, remarkTerms]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  )
}
