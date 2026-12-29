import { Highlight, themes } from 'prism-react-renderer'
import { useState } from 'react'
import { langAlias } from '../lib/prism'

const langName: Record<string, string> = {
  ts: 'TypeScript',
  typescript: 'TypeScript',
  js: 'JavaScript',
  javascript: 'JavaScript',
  py: 'Python',
  python: 'Python',
  text: 'Text',
  plain: 'Text',
}
const codeTheme = { ...themes.oneDark, plain: { ...themes.oneDark.plain, backgroundColor: 'transparent' } }

export function CodeBlock({ code, lang = 'plain', title }: { code: string; lang?: string; title?: string }) {
  const [copied, setCopied] = useState(false)
  const body = code.replace(/\n$/, '')
  const numbered = body.split('\n').length > 3 && lang !== 'text'
  const copy = () =>
    navigator.clipboard.writeText(body).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    })
  return (
    <figure className="code">
      <figcaption className="code-bar">
        <span>{langName[lang] ?? lang}</span>
        {title && <span className="code-title">{title}</span>}
        <button className="code-copy" onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </figcaption>
      <Highlight code={body} language={langAlias[lang] ?? lang} theme={codeTheme}>
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          <pre className={numbered ? `${className} numbered` : className} style={style}>
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                {numbered && (
                  <span className="ln" aria-hidden>
                    {i + 1}
                  </span>
                )}
                <span>
                  {line.map((token, k) => (
                    <span key={k} {...getTokenProps({ token })} />
                  ))}
                </span>
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </figure>
  )
}
