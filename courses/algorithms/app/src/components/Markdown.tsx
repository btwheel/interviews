import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Children, isValidElement, type ReactNode } from 'react'
import { CodeBlock } from './Code'
import { slugify } from '../content'

const text = (node: ReactNode): string =>
  Children.toArray(node)
    .map((c) =>
      typeof c === 'string' || typeof c === 'number'
        ? String(c)
        : isValidElement<{ children?: ReactNode }>(c)
          ? text(c.props.children)
          : '',
    )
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
    if (!lang && !code.includes('\n')) return <code {...rest}>{children}</code>
    return <CodeBlock code={code} lang={lang ?? 'text'} />
  },
  table: ({ children }) => (
    <div className="table-wrap">
      <table>{children}</table>
    </div>
  ),
}

export function Markdown({ children, className = 'prose' }: { children: string; className?: string }) {
  return (
    <div className={className}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  )
}

export const headings = (md: string) => [...md.matchAll(/^## (.+)$/gm)].map((m) => ({ title: m[1], id: slugify(m[1]) }))
