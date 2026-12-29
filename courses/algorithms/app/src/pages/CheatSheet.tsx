import { useState } from 'react'
import { Link } from 'react-router-dom'
import { units } from '../content'
import { CodeBlock } from '../components/Code'

const growth = [
  { c: 'O(1)', n: 'constant', ex: 'array index, hash lookup', max: 'any n' },
  { c: 'O(log n)', n: 'logarithmic', ex: 'binary search, heap push/pop', max: 'any n' },
  { c: 'O(n)', n: 'linear', ex: 'one pass, two pointers, sliding window', max: 'n ≤ 10^8' },
  { c: 'O(n log n)', n: 'linearithmic', ex: 'sorting, heap of n items', max: 'n ≤ 10^6' },
  { c: 'O(n²)', n: 'quadratic', ex: 'all pairs, 2D DP over two strings', max: 'n ≤ 10^4' },
  { c: 'O(n³)', n: 'cubic', ex: 'Floyd-Warshall, interval DP', max: 'n ≤ 500' },
  { c: 'O(2ⁿ)', n: 'exponential', ex: 'all subsets, bitmask DP', max: 'n ≤ 20' },
  { c: 'O(n!)', n: 'factorial', ex: 'all permutations', max: 'n ≤ 10' },
]

export function CheatSheet() {
  const [lang, setLang] = useState<'js' | 'py'>('js')
  return (
    <>
      <div className="head">
        <div className="eyebrow">CHEAT SHEET</div>
        <h1>Patterns, costs and templates on one page</h1>
        <p className="lede">Read it before a mock or an interview. Each row links back to the unit that teaches it.</p>
      </div>
      <h2>From constraints to complexity</h2>
      <p className="muted small">
        About 10^8 simple operations run in a second. The input size tells you which complexity the interviewer expects.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Complexity</th>
              <th>Name</th>
              <th>Typical source</th>
              <th>Fits when</th>
            </tr>
          </thead>
          <tbody>
            {growth.map((g) => (
              <tr key={g.c}>
                <td className="mono">{g.c}</td>
                <td>{g.n}</td>
                <td>{g.ex}</td>
                <td className="mono">{g.max}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 style={{ marginTop: '2rem' }}>If the problem says…</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Signal</th>
              <th>Reach for</th>
            </tr>
          </thead>
          <tbody>
            {units.flatMap((u) =>
              u.signals.map((s) => (
                <tr key={u.id + s}>
                  <td>{s}</td>
                  <td>
                    <Link to={`/units/${u.id}`}>{u.title}</Link>
                  </td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
      <h2 style={{ marginTop: '2rem' }}>Operation costs</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Unit</th>
              <th>Operation</th>
              <th>Time</th>
              <th>Space</th>
            </tr>
          </thead>
          <tbody>
            {units.flatMap((u) =>
              u.complexity.map((c, i) => (
                <tr key={u.id + c.op}>
                  <td>{i === 0 ? <Link to={`/units/${u.id}`}>{u.title}</Link> : ''}</td>
                  <td>{c.op}</td>
                  <td className="mono">{c.time}</td>
                  <td className="mono">{c.space}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
      <div className="section">
        <h2>Templates</h2>
        <div className="seg">
          <button className={lang === 'js' ? 'on' : ''} onClick={() => setLang('js')}>
            JavaScript
          </button>
          <button className={lang === 'py' ? 'on' : ''} onClick={() => setLang('py')}>
            Python
          </button>
        </div>
      </div>
      <div className="grid2">
        {units.map((u) => (
          <div key={u.id}>
            <h3>
              <Link to={`/units/${u.id}`}>{u.title}</Link>: {u.template.title}
            </h3>
            <CodeBlock code={u.template[lang]} lang={lang} />
          </div>
        ))}
      </div>
    </>
  )
}
