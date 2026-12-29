import { Highlight, themes } from 'prism-react-renderer'
import { useEffect, useId, useRef, useState } from 'react'
import { langAlias } from '../lib/prism'
import { useTheme } from './theme'
import { sqlDocs } from '../content/sqlDocs'

const langName: Record<string, string> = {
  sql: 'SQL', java: 'Java', ts: 'TypeScript', typescript: 'TypeScript', tsx: 'TypeScript', js: 'JavaScript', javascript: 'JavaScript',
  bash: 'Shell', sh: 'Shell', shell: 'Shell', yaml: 'YAML', yml: 'YAML', json: 'JSON', python: 'Python', py: 'Python',
  properties: 'Properties', protobuf: 'Protobuf', proto: 'Protobuf', promql: 'PromQL', go: 'Go', dockerfile: 'Dockerfile',
  docker: 'Dockerfile', ini: 'INI', toml: 'TOML', xml: 'XML', diff: 'Diff', http: 'HTTP', text: 'Text', txt: 'Text', plain: 'Text',
}

const codeTheme = { ...themes.oneDark, plain: { ...themes.oneDark.plain, backgroundColor: 'transparent' } }

export function CodeBlock({ code, lang = 'plain', title }: { code: string; lang?: string; title?: string }) {
  const [copied, setCopied] = useState(false)
  const language = langAlias[lang] ?? lang
  const body = code.replace(/\n$/, '')
  const numbered = body.split('\n').length > 3
  const isSql = language === 'sql'
  const copy = () => {
    navigator.clipboard.writeText(body).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    })
  }
  return (
    <figure className="code">
      <figcaption className="code-bar">
        <span className="code-lang">{langName[lang] ?? lang}</span>
        {title && <span className="code-title">{title}</span>}
        <button className="code-copy" onClick={copy} aria-label="Copy code">
          {copied ? (
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>
          )}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </figcaption>
      <Highlight code={body} language={language} theme={codeTheme}>
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          <pre className={numbered ? `${className} numbered` : className} style={style}>
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                {numbered && <span className="ln" aria-hidden>{i + 1}</span>}
                <span className="lc">
                  {line.map((token, k) => {
                    const props = getTokenProps({ token })
                    const word = token.content.trim().toUpperCase()
                    return isSql && sqlDocs[word] && /keyword|function|boolean|operator/.test(token.types.join(' '))
                      ? <span key={k} {...props} className={props.className + ' tip'} data-tip-sql={word} />
                      : <span key={k} {...props} />
                  })}
                </span>
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </figure>
  )
}

let mermaidLoader: Promise<typeof import('mermaid').default> | null = null

export function Mermaid({ chart }: { chart: string }) {
  const { theme } = useTheme()
  const ref = useRef<HTMLDivElement>(null)
  const id = 'm' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const [error, setError] = useState('')
  useEffect(() => {
    let alive = true
    mermaidLoader ??= import('mermaid').then((m) => m.default)
    mermaidLoader.then(async (mermaid) => {
      const dark = theme === 'dark'
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        fontFamily: 'inherit',
        theme: 'base',
        flowchart: { curve: 'basis', padding: 14 },
        themeVariables: dark
          ? { primaryColor: '#2a2418', primaryBorderColor: '#e6a643', primaryTextColor: '#ecebe6', lineColor: '#8a877d', secondaryColor: '#1d2a2e', tertiaryColor: '#22221e', background: '#1a1a17', mainBkg: '#2a2418', textColor: '#ecebe6', actorBkg: '#2a2418', actorBorder: '#e6a643', actorTextColor: '#ecebe6', signalColor: '#bdbab0', signalTextColor: '#ecebe6', noteBkgColor: '#2b2b26', noteTextColor: '#ecebe6', edgeLabelBackground: '#1a1a17', fontSize: '14px' }
          : { primaryColor: '#fdf3e2', primaryBorderColor: '#c27c14', primaryTextColor: '#1c1b18', lineColor: '#8d8a80', secondaryColor: '#e8f3f5', tertiaryColor: '#f2f1ec', background: '#ffffff', mainBkg: '#fdf3e2', textColor: '#1c1b18', actorBkg: '#fdf3e2', actorBorder: '#c27c14', actorTextColor: '#1c1b18', signalColor: '#5f5d56', signalTextColor: '#1c1b18', noteBkgColor: '#f2f1ec', noteTextColor: '#1c1b18', edgeLabelBackground: '#ffffff', fontSize: '14px' },
      })
      try {
        const { svg } = await mermaid.render(id + theme, chart)
        if (alive && ref.current) ref.current.innerHTML = svg
        setError('')
      } catch (e) {
        if (alive) setError(String(e instanceof Error ? e.message : e))
      }
    })
    return () => {
      alive = false
    }
  }, [chart, theme, id])
  return (
    <figure className="mermaid">
      <div ref={ref} />
      {error && (
        <>
          <p className="muted small">Diagram could not render; source shown.</p>
          <CodeBlock code={chart} lang="text" title="mermaid" />
        </>
      )}
    </figure>
  )
}
