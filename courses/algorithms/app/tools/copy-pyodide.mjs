import { cpSync, mkdirSync, existsSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

const app = resolve(import.meta.dirname, '..')
const from = join(app, 'node_modules', 'pyodide')
const to = join(app, 'public', 'pyodide')
mkdirSync(to, { recursive: true })
for (const f of ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']) {
  const src = join(from, f)
  const dst = join(to, f)
  if (!existsSync(dst) || statSync(dst).mtimeMs < statSync(src).mtimeMs) cpSync(src, dst)
}
