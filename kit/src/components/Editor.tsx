import { javascript } from '@codemirror/lang-javascript'
import { oneDark } from '@codemirror/theme-one-dark'
import { indentUnit } from '@codemirror/language'
import { EditorView, basicSetup } from 'codemirror'
import { useEffect, useRef } from 'react'
import { t } from '../i18n'

export default function Editor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const host = useRef<HTMLDivElement>(null)
  const change = useRef(onChange)
  change.current = onChange
  useEffect(() => {
    const view = new EditorView({
      doc: value,
      parent: host.current!,
      extensions: [
        basicSetup,
        javascript({ typescript: true }),
        oneDark,
        indentUnit.of('  '),
        EditorView.contentAttributes.of({ 'aria-label': t('Code editor') }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) change.current(u.state.doc.toString())
        }),
      ],
    })
    return () => view.destroy()
  }, [])
  return <div className="editor" ref={host} />
}
