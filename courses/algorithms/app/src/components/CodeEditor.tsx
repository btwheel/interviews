import { useEffect, useRef } from 'react'
import { EditorView, basicSetup } from 'codemirror'
import { keymap } from '@codemirror/view'
import { Compartment, EditorState } from '@codemirror/state'
import { indentWithTab } from '@codemirror/commands'
import { indentUnit } from '@codemirror/language'
import { javascript } from '@codemirror/lang-javascript'
import { python } from '@codemirror/lang-python'
import { oneDark } from '@codemirror/theme-one-dark'
import type { Lang } from '../types'
import { useTheme } from './theme'

const langExt = (l: Lang) =>
  l === 'py' ? [python(), indentUnit.of('    ')] : [javascript({ typescript: l === 'ts' }), indentUnit.of('  ')]

export function CodeEditor({
  value,
  onChange,
  lang,
  onRun,
}: {
  value: string
  onChange: (v: string) => void
  lang: Lang
  onRun: () => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const langC = useRef(new Compartment())
  const themeC = useRef(new Compartment())
  const cb = useRef({ onChange, onRun })
  cb.current = { onChange, onRun }
  const { theme } = useTheme()

  useEffect(() => {
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          basicSetup,
          keymap.of([
            {
              key: 'Mod-Enter',
              run: () => {
                cb.current.onRun()
                return true
              },
            },
            indentWithTab,
          ]),
          langC.current.of(langExt(lang)),
          themeC.current.of(theme === 'dark' ? oneDark : []),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) cb.current.onChange(u.state.doc.toString())
          }),
          EditorView.theme({
            '&': { height: '100%' },
            '.cm-scroller': { fontFamily: 'var(--mono)', fontSize: '13.5px' },
          }),
        ],
      }),
    })
    view.current = v
    return () => v.destroy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    view.current?.dispatch({ effects: langC.current.reconfigure(langExt(lang)) })
  }, [lang])
  useEffect(() => {
    view.current?.dispatch({ effects: themeC.current.reconfigure(theme === 'dark' ? oneDark : []) })
  }, [theme])
  useEffect(() => {
    const v = view.current
    if (v && v.state.doc.toString() !== value)
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } })
  }, [value])

  return <div className="cm-host" ref={host} />
}
