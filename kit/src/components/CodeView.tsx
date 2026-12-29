import { Highlight, themes } from 'prism-react-renderer'
import type { ReactNode } from 'react'
import { t } from '../i18n'

type Row = { kind: 'same' | 'add' | 'del'; text: string; n?: number }

export function diffRows(before: string | undefined, code: string): Row[] {
  const b = code.split('\n')
  if (before === undefined) return b.map((text, i) => ({ kind: 'same', text, n: i + 1 }))
  const a = before.split('\n')
  const t = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1])
  const rows: Row[] = []
  let i = 0,
    j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      rows.push({ kind: 'same', text: b[j], n: ++j })
      i++
    } else if (i < a.length && (j === b.length || t[i + 1][j] >= t[i][j + 1])) rows.push({ kind: 'del', text: a[i++] })
    else rows.push({ kind: 'add', text: b[j], n: ++j })
  }
  return rows
}

export const changed = (before: string | undefined, code: string) => {
  const r = diffRows(before, code)
  return { add: r.filter((x) => x.kind === 'add').length, del: r.filter((x) => x.kind === 'del').length }
}

interface Props {
  code: string
  before?: string
  lang: string
  onLine?: (n: number) => void
  marked?: (n: number) => string
  below?: (n: number) => ReactNode
}

export function CodeView({ code, before, lang, onLine, marked, below }: Props) {
  const rows = diffRows(before, code)
  const wrap = lang === 'text' || lang === 'markdown'
  return (
    <Highlight
      code={rows.map((r) => r.text).join('\n')}
      language={lang === 'ts' ? 'typescript' : lang}
      theme={{ ...themes.oneDark, plain: { color: 'var(--code-ink)', backgroundColor: 'transparent' } }}
    >
      {({ tokens, getTokenProps }) => (
        <div className={`cv ${wrap ? 'wrap' : ''}`} role="group" aria-label={t('Code')}>
          {tokens.map((line, i) => {
            const { kind, n } = rows[i]
            return (
              <div key={i} className="cv-item">
                <div data-n={n} className={`cv-row ${kind} ${n ? (marked?.(n) ?? '') : ''}`}>
                  {onLine && n ? (
                    <button className="cv-n" onClick={() => onLine(n)} aria-label={t('Comment on line {n}', { n })}>
                      {n}
                    </button>
                  ) : (
                    <span className="cv-n">{n ?? ''}</span>
                  )}
                  <span className="cv-s" aria-hidden>
                    {kind === 'add' ? '+' : kind === 'del' ? '-' : ''}
                  </span>
                  <code
                    onClick={() => {
                      if (n && !getSelection()?.toString()) onLine?.(n)
                    }}
                  >
                    {line.map((t, k) => (
                      <span key={k} {...getTokenProps({ token: t })} />
                    ))}
                  </code>
                </div>
                {n && below?.(n)}
              </div>
            )
          })}
        </div>
      )}
    </Highlight>
  )
}
