import { Link } from 'react-router-dom'
import type { Feedback } from '../lib/store'
import { topicById } from '../content/grammar'

const LABELS: Record<string, string> = {
  task: 'Task',
  organisation: 'Organisation',
  vocabulary: 'Vocabulary',
  grammar: 'Grammar',
  tone: 'Tone',
}

export default function FeedbackView({ fb }: { fb: Feedback }) {
  const byTopic = new Map<string, number>()
  for (const e of fb.errors) if (e.topic && e.topic !== 'other') byTopic.set(e.topic, (byTopic.get(e.topic) ?? 0) + 1)
  return (
    <div className="stack">
      <div className="row">
        {fb.level && <span className="tag lvl">Level {fb.level}</span>}
        {fb.scores &&
          Object.entries(fb.scores).map(([k, v]) => (
            <span key={k} className={`tag ${v >= 4 ? 'good' : v <= 2 ? 'bad' : ''}`}>
              {LABELS[k] ?? k} {v}/5
            </span>
          ))}
      </div>
      <p>{fb.summary}</p>
      {fb.strengths.length > 0 && (
        <div>
          <h3>What works</h3>
          <ul>
            {fb.strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}
      {fb.errors.length > 0 && (
        <div className="stack">
          <h3>Corrections ({fb.errors.length})</h3>
          {fb.errors.map((e, i) => {
            const t = topicById[e.topic]
            return (
              <div key={i} className={`err ${e.severity}`}>
                <div>
                  <del>{e.original}</del> → <ins>{e.correction}</ins>
                </div>
                <small>{e.explanation}</small>
                <div className="row" style={{ gap: 6, marginTop: 4 }}>
                  <span className={`tag ${e.severity === 'error' ? 'bad' : 'warn'}`}>{e.severity}</span>
                  {t && (
                    <Link to={`/grammar/${t.id}`} className="tag lvl">
                      Review: {t.title}
                    </Link>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
      {byTopic.size > 0 && (
        <div className="note">
          <b>Go back to these grammar topics:</b>{' '}
          {[...byTopic]
            .sort((a, b) => b[1] - a[1])
            .map(([id, n], i) => (
              <span key={id}>
                {i > 0 && ', '}
                <Link to={`/grammar/${id}`}>{topicById[id]?.title ?? id}</Link> ({n})
              </span>
            ))}
        </div>
      )}
      {fb.better && fb.better.length > 0 && (
        <div className="stack">
          <h3>Say it more naturally</h3>
          {fb.better.map((b, i) => (
            <div key={i} className="err unnatural">
              <div className="muted">{b.said}</div>
              <div>
                <ins>{b.natural}</ins>
              </div>
            </div>
          ))}
        </div>
      )}
      {fb.improved && (
        <details>
          <summary>
            <b>An improved version</b>
          </summary>
          <p style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{fb.improved}</p>
        </details>
      )}
      {fb.phrases && fb.phrases.length > 0 && (
        <div>
          <h3>Useful phrases for this task</h3>
          <ul>
            {fb.phrases.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
      )}
      {fb.next && (
        <p className="note teal">
          <b>Next time:</b> {fb.next}
        </p>
      )}
    </div>
  )
}
