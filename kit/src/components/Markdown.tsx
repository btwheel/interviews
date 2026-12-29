import { Highlight, themes } from 'prism-react-renderer'
import { Children, isValidElement, useState, type ReactNode } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { sitePrefix, t } from '../i18n'

export function CopyButton({
  text,
  label = t('Copy'),
  className = 'btn small',
}: {
  text: string
  label?: string
  className?: string
}) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle')
  const copy = () =>
    navigator.clipboard
      .writeText(text)
      .then(
        () => setState('done'),
        () => setState('failed'),
      )
      .then(() => setTimeout(() => setState('idle'), 1600))
  return (
    <button className={className} onClick={copy} aria-live="polite">
      {state === 'done' ? t('Copied') : state === 'failed' ? t('Copy failed, select the text') : label}
    </button>
  )
}

const plain = { ...themes.oneDark, plain: { ...themes.oneDark.plain, backgroundColor: 'transparent' } }

const names: Record<string, string> = {
  ts: 'TypeScript',
  tsx: 'TSX',
  typescript: 'TypeScript',
  js: 'JavaScript',
  jsx: 'JSX',
  html: 'HTML',
  css: 'CSS',
  sql: 'SQL',
  json: 'JSON',
  http: 'HTTP',
  python: 'Python',
  py: 'Python',
  yaml: 'YAML',
  md: 'Markdown',
  bash: 'Shell',
  sh: 'Shell',
}

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const body = code.replace(/\n$/, '')
  if (lang === 'text')
    return (
      <figure className="diagram">
        <pre tabIndex={0}>{body}</pre>
      </figure>
    )
  return (
    <figure className="code">
      <figcaption>
        <span>{names[lang] ?? lang}</span>
        <CopyButton text={body} className="code-copy" />
      </figcaption>
      <Highlight code={body} language={lang} theme={plain}>
        {({ tokens, getLineProps, getTokenProps, style }) => (
          <pre style={style} tabIndex={0}>
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                {line.map((t, k) => (
                  <span key={k} {...getTokenProps({ token: t })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </figure>
  )
}

const textOf = (node: ReactNode): string =>
  Children.toArray(node)
    .map((c) =>
      typeof c === 'string' || typeof c === 'number'
        ? String(c)
        : isValidElement<{ children?: ReactNode }>(c)
          ? textOf(c.props.children)
          : '',
    )
    .join('')
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const components: Components = {
  h2: ({ children }) => <h2 id={slugify(textOf(children))}>{children}</h2>,
  a: ({ href, children }) => (
    <a
      href={href?.startsWith('/') ? `${sitePrefix}${href}` : href}
      {...(href?.startsWith('#') ? {} : { target: '_blank', rel: 'noreferrer' })}
    >
      {children}
    </a>
  ),
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children }) => {
    const lang = /language-([\w-]+)/.exec(className ?? '')?.[1]
    const code = String(children)
    return !lang && !code.includes('\n') ? <code>{children}</code> : <CodeBlock code={code} lang={lang ?? 'text'} />
  },
  table: ({ children }) => (
    <div className="table-wrap" tabIndex={0}>
      <table>{children}</table>
    </div>
  ),
}

// On a phone each table row becomes a block, so every cell carries the name of its column.
const label = (root: HTMLDivElement | null) =>
  root?.querySelectorAll('table').forEach((table) => {
    const heads = [...table.querySelectorAll('thead th')].map((h) => h.textContent ?? '')
    table
      .querySelectorAll('tbody tr')
      .forEach((row) => [...row.children].forEach((cell, i) => cell.setAttribute('data-label', heads[i] ?? '')))
  })

export const Markdown = ({ children }: { children: string }) => (
  <div className="prose" ref={label}>
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  </div>
)
