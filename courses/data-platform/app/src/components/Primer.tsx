import { Link } from 'react-router-dom'
import type { LessonPrimer, RoadmapNode } from '../types'
import { nodeById } from '../content/roadmap'

function Glyph({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  )
}

const ICON = {
  know: 'M20 6 9 17l-5-5',
  learn: 'M12 3 2 8l10 5 10-5-10-5Zm-6 7.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-5.5',
  words: 'M4 19V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2Zm4-12h6m-6 4h4',
  tips: 'M9 18h6m-5 3h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3Z',
}

export function Primer({ node, primer }: { node: RoadmapNode; primer?: LessonPrimer }) {
  const learn = primer?.learn ?? node.objectives
  return (
    <section className="primer" aria-labelledby="primer-title">
      <header className="primer-head">
        <span className="primer-badge">Start here</span>
        <h2 id="primer-title">Before you start</h2>
        {primer?.oneLine && <p className="primer-line">{primer.oneLine}</p>}
      </header>

      <div className="primer-cols">
        <div className="primer-box">
          <h3><span className="pi know"><Glyph d={ICON.know} /></span>You should already know</h3>
          <ul className="primer-list">
            {(primer?.know ?? []).map((k) => <li key={k}>{k}</li>)}
          </ul>
          {node.prereqs.length > 0 && (
            <p className="primer-pre">
              <span className="muted small">Read first:</span>
              {node.prereqs.map((pid) => nodeById[pid] && <Link key={pid} className="chip-link" to={`/lessons/${pid}`}>{nodeById[pid].title}</Link>)}
            </p>
          )}
          {!primer && node.prereqs.length === 0 && <p className="muted small">Nothing special. This lesson starts from zero.</p>}
        </div>
        <div className="primer-box">
          <h3><span className="pi learn"><Glyph d={ICON.learn} /></span>After this lesson you can</h3>
          <ol className="primer-steps">
            {learn.map((l) => <li key={l}>{l}</li>)}
          </ol>
        </div>
      </div>

      {primer && primer.words.length > 0 && (
        <div className="primer-block">
          <h3><span className="pi words"><Glyph d={ICON.words} /></span>Key words</h3>
          <dl className="primer-words">
            {primer.words.map((w) => (
              <div key={w.word}>
                <dt>{w.word}</dt>
                <dd>{w.meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {primer && primer.tips.length > 0 && (
        <div className="primer-block primer-tips">
          <h3><span className="pi tips"><Glyph d={ICON.tips} /></span>Tips</h3>
          <ul>
            {primer.tips.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
      )}

      <footer className="primer-foot">
        <span><b>Time</b> {node.effort}</span>
        <span><b>Done when</b> {node.done}</span>
      </footer>
    </section>
  )
}
