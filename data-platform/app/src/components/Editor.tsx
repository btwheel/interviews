import type { KeyboardEvent } from 'react'

export function Editor({ value, onChange, rows = 18, label }: { value: string; onChange: (v: string) => void; rows?: number; label: string }) {
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Tab' || e.shiftKey) return
    e.preventDefault()
    const el = e.currentTarget
    const { selectionStart: s, selectionEnd: end } = el
    onChange(value.slice(0, s) + '  ' + value.slice(end))
    requestAnimationFrame(() => el.setSelectionRange(s + 2, s + 2))
  }
  return <textarea className="editor" spellCheck={false} rows={rows} value={value} aria-label={label} onChange={(e) => onChange(e.target.value)} onKeyDown={onKey} />
}
