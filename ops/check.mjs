// Everything a change must pass, in one go: npm run check
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT } from '../lib/paths.mjs'

const checks = [
  ['Guides: jobs, businesses, departments', 'node', ['guides/check.mjs']],
  ['Courses', 'node', ['kit/tools/check.mjs']],
  ['Languages', 'node', ['locales/check.mjs']],
]
if (existsSync(join(ROOT, 'kit', 'node_modules')))
  checks.push(['Course app types', 'npm', ['--prefix', 'kit', 'run', 'typecheck', '--silent']])
else console.log('Course app types: skipped. Run "npm ci --prefix kit" first.')

const run = ([name, command, args]) =>
  new Promise((done) => {
    let output = ''
    const child = spawn(command, args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] })
    child.stdout.on('data', (part) => {
      output += part
    })
    child.stderr.on('data', (part) => {
      output += part
    })
    child.on('close', (code) => {
      console.log(`\n${code ? 'FAILED' : 'ok'}  ${name}\n${output.trim().replace(/^/gm, '    ')}`)
      done(code)
    })
  })
process.exitCode = (await Promise.all(checks.map(run))).some(Boolean) ? 1 : 0
