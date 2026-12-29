// Runs every problem's JS and Python reference solution against its tests and checks the unit graph.
import { readdirSync, writeFileSync, mkdtempSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { curriculum } from '../src/content/curriculum.ts'
import { runJs, PY_BOOT, pySpec, finishPy, starter } from '../src/lib/harness.ts'

const dir = resolve(import.meta.dirname, '../src/content/units')
const only = process.argv[2]
const files = readdirSync(dir).filter((f) => f.endsWith('.ts') && (!only || f.startsWith(only)))
const units = []
for (const f of files) units.push((await import(join(dir, f))).unit)
const all = units
const problems = []
const errors = []
const ids = new Set()
const meta = new Map(curriculum.map((m) => [m.id, m]))
for (const u of all) {
  if (!u || !u.id) {
    errors.push('A unit file does not export `unit`.')
    continue
  }
  const m = meta.get(u.id)
  if (!m) errors.push(`${u.id}: not in curriculum`)
  else if (m.phase !== u.phase || m.prereqs.join() !== u.prereqs.join())
    errors.push(`${u.id}: phase or prereqs differ from curriculum`)
  for (const k of ['terms', 'resources', 'problems', 'practice', 'quiz', 'signals', 'outcomes'])
    if (!Array.isArray(u[k]) || u[k].length === 0) errors.push(`${u.id}: ${k} is empty`)
  for (const q of u.quiz)
    if (!(q.answer >= 0 && q.answer < q.options.length)) errors.push(`${u.id}: quiz answer out of range: ${q.q}`)
  for (const p of u.problems) {
    if (ids.has(p.id)) errors.push(`duplicate problem id ${p.id}`)
    ids.add(p.id)
    if (p.tests.length < 4) errors.push(`${p.id}: only ${p.tests.length} tests`)
    if (/\$\{/.test(p.solution.js + p.solution.py)) errors.push(`${p.id}: solution contains \${`)
    for (const lang of ['js', 'ts', 'py']) starter(p, lang)
    problems.push({ unit: u.id, p })
  }
}
let fails = 0
for (const { unit, p } of problems) {
  const res = runJs(p, p.solution.js, () => {})
  if (res.compileError) {
    errors.push(`${unit}/${p.id} JS: ${res.compileError}`)
    continue
  }
  res.results.forEach((r, i) => {
    if (!r.pass) {
      fails++
      errors.push(
        `${unit}/${p.id} JS test ${i}: expected ${JSON.stringify(r.expected)} got ${JSON.stringify(r.actual ?? r.error)}`,
      )
    }
  })
}
const tmp = mkdtempSync(join(tmpdir(), 'algo-verify-'))
const script = join(tmp, 'run.py')
writeFileSync(
  script,
  PY_BOOT +
    `
_jobs = json.loads(sys.stdin.read())
_outs = [json.loads(_run(j['spec'], j['code'])) for j in _jobs]
sys.__stdout__.write(json.dumps(_outs))
`,
)
const py = spawnSync('python3', ['-I', script], {
  input: JSON.stringify(problems.map(({ p }) => ({ spec: pySpec(p), code: p.solution.py }))),
  maxBuffer: 1 << 28,
})
if (py.status !== 0) errors.push('python harness failed: ' + py.stderr.toString().slice(0, 2000))
else {
  const outs = JSON.parse(py.stdout.toString())
  problems.forEach(({ unit, p }, k) => {
    const res = finishPy(p, outs[k])
    if (res.compileError) {
      errors.push(`${unit}/${p.id} PY: ${res.compileError.split('\n').slice(-3).join(' ')}`)
      return
    }
    res.results.forEach((r, i) => {
      if (!r.pass) {
        fails++
        errors.push(
          `${unit}/${p.id} PY test ${i}: expected ${JSON.stringify(r.expected)} got ${JSON.stringify(r.actual ?? r.error)}`,
        )
      }
    })
  })
}
console.log(
  `${all.length} units, ${problems.length} problems, ${problems.reduce((n, x) => n + x.p.tests.length, 0)} tests`,
)
if (errors.length) {
  console.log(errors.slice(0, 80).join('\n'))
  console.log(`${errors.length} problems found`)
  process.exit(1)
}
console.log('all solutions pass in JS and Python')
