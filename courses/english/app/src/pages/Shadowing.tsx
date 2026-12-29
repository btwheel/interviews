import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PROTOCOL, VIDEOS, type ShadowVideo } from '../content/shadowing'
import { videoById } from '../content/watch'
import { SHADOW_RESEARCH } from '../content/resources'
import { BANKS } from '../content/phrases'
import { LEVELS } from '../content/syllabus'
import VideoStudio, { LineCheck } from '../components/VideoStudio'
import { speak } from '../lib/speech'
import { useStore, useStudyTimer } from '../lib/store'

export default function Shadowing() {
  useStudyTimer('shadow')
  const { id } = useParams()
  const video = id ? findVideo(id) : undefined
  return video ? <Studio v={video} /> : <Library />
}

function findVideo(id: string): ShadowVideo | undefined {
  const own = VIDEOS.find((v) => v.yt === id)
  if (own) return own
  const hit = videoById[id]
  return (
    hit && {
      yt: id,
      title: hit.video.title,
      speaker: hit.channel.name,
      level: hit.channel.levels[0],
      topic: 'Learning',
      accent: hit.channel.accent === 'UK' || hit.channel.accent === 'US' ? hit.channel.accent : 'mixed',
    }
  )
}

function Library() {
  const { state } = useStore()
  const [tab, setTab] = useState<'videos' | 'sentences' | 'how'>('videos')
  return (
    <div>
      <h1>Shadowing</h1>
      <p className="lead">
        Speak along with a native speaker, half a beat behind, copying the rhythm, stress and intonation. Ten to fifteen
        minutes a day on the same short clip.
      </p>
      <div className="tabs">
        <button className={tab === 'videos' ? 'on' : ''} onClick={() => setTab('videos')}>
          Video shadowing
        </button>
        <button className={tab === 'sentences' ? 'on' : ''} onClick={() => setTab('sentences')}>
          Sentence shadowing
        </button>
        <button className={tab === 'how' ? 'on' : ''} onClick={() => setTab('how')}>
          How it works
        </button>
      </div>
      {tab === 'how' && <How />}
      {tab === 'sentences' && <Sentences />}
      {tab === 'videos' && (
        <div className="stack" style={{ gap: 18 }}>
          <div className="note teal">
            Choose a clip one level below or at your level ({state.level}). Every video has a timed transcript: loop a
            line, slow it down, hide the text for blind shadowing, and record yourself.
          </div>
          {LEVELS.map((lvl) => {
            const list = VIDEOS.filter((v) => v.level === lvl)
            if (!list.length) return null
            return (
              <section key={lvl}>
                <h2 style={{ marginTop: 0 }}>{lvl}</h2>
                <div className="grid">
                  {list.map((v) => {
                    const s = state.shadow[v.yt]
                    return (
                      <Link
                        key={v.yt}
                        to={`/shadowing/${v.yt}`}
                        className="card"
                        style={{ color: 'inherit', textDecoration: 'none', padding: 0, overflow: 'hidden' }}
                      >
                        <img
                          src={`https://i.ytimg.com/vi/${v.yt}/mqdefault.jpg`}
                          alt=""
                          style={{ width: '100%', display: 'block', aspectRatio: '16/9', objectFit: 'cover' }}
                          loading="lazy"
                        />
                        <div style={{ padding: '12px 16px' }}>
                          <h3 style={{ marginBottom: 2 }}>{v.title}</h3>
                          <small>
                            {v.speaker} · {v.topic} · {v.accent}
                          </small>
                          {s && (
                            <div>
                              <span className="tag good">{s.reps} rounds</span>
                            </div>
                          )}
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}

function How() {
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="list">
        {PROTOCOL.map((p, i) => (
          <div key={p.step} className="row" style={{ alignItems: 'start' }}>
            <span className="stat" style={{ width: 36, color: 'var(--orange)' }}>
              {i + 1}
            </span>
            <div style={{ flex: 1 }}>
              <b>{p.step}</b>
              <p className="muted" style={{ margin: 0 }}>
                {p.body}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="grid">
        <div className="card">
          <h3>Why it works</h3>
          <p className="muted" style={{ margin: 0 }}>
            You hear and say the same words at the same time, so your mouth learns the sound chunks, linking and stress
            of real speech. Studies report gains in fluency, pronunciation and listening.
          </p>
        </div>
        <div className="card">
          <h3>Common mistakes</h3>
          <p className="muted" style={{ margin: 0 }}>
            Clips that are too hard, too long or too fast; only reading the transcript without listening; never
            recording yourself. Keep it short and repeat it.
          </p>
        </div>
        <div className="card">
          <h3>Pick the right clip</h3>
          <p className="muted" style={{ margin: 0 }}>
            One speaker, clear audio, 30 seconds to 2 minutes, a style you want to sound like (casual, presentation,
            meeting).
          </p>
        </div>
      </div>
      <h2>Research</h2>
      <ul>
        {SHADOW_RESEARCH.map((r) => (
          <li key={r.url}>
            <a href={r.url} target="_blank" rel="noreferrer">
              {r.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Studio({ v }: { v: ShadowVideo }) {
  const { state, update } = useStore()
  const id = v.yt
  const reps = state.shadow[id]?.reps ?? 0
  const [step, setStep] = useState(Math.min(reps, PROTOCOL.length - 1))
  const round = () =>
    update((s) => ({ ...s, shadow: { ...s.shadow, [id]: { reps: (s.shadow[id]?.reps ?? 0) + 1, last: Date.now() } } }))
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div>
        <Link to="/shadowing">← All clips</Link>
        <h1 style={{ marginTop: 8 }}>{v.title}</h1>
        <p className="muted">
          {v.speaker} · {v.level} · {v.accent} accent · {reps} rounds done
        </p>
      </div>
      <div className="card">
        <div className="row" style={{ gap: 6 }}>
          {PROTOCOL.map((p, i) => (
            <button key={p.step} className={`small ${i === step ? 'on' : ''}`} onClick={() => setStep(i)}>
              {i + 1}. {p.step}
            </button>
          ))}
        </div>
        <p style={{ margin: '10px 0 0' }}>{PROTOCOL[step].body}</p>
        <div className="row" style={{ marginTop: 10 }}>
          <button className="primary small" onClick={round}>
            +1 round done
          </button>
          {step < PROTOCOL.length - 1 && (
            <button className="small" onClick={() => setStep(step + 1)}>
              Next step →
            </button>
          )}
        </div>
      </div>
      <VideoStudio id={id} mode="shadow" />
    </div>
  )
}

function Sentences() {
  const [bank, setBank] = useState(BANKS[0].id)
  const [rate, setRate] = useState(0.9)
  const [cur, setCur] = useState<string | null>(null)
  const b = BANKS.find((x) => x.id === bank)!
  return (
    <div className="stack" style={{ gap: 14 }}>
      <p className="sub">
        Short, useful sentences read by your browser’s voice. Listen, say it with the voice, then record and check. Good
        for daily phrases you want to say without thinking.
      </p>
      <div className="row">
        <select value={bank} onChange={(e) => setBank(e.target.value)}>
          {BANKS.map((x) => (
            <option key={x.id} value={x.id}>
              {x.title}
            </option>
          ))}
        </select>
        <span className="muted">Voice speed</span>
        <div className="seg">
          {[0.7, 0.9, 1].map((r) => (
            <button key={r} className={rate === r ? 'on' : ''} onClick={() => setRate(r)}>
              {r}×
            </button>
          ))}
        </div>
      </div>
      {b.groups.map((g) => (
        <section key={g.title}>
          <h3>{g.title}</h3>
          <div className="list">
            {g.phrases.map(([en, tr]) => (
              <div key={en}>
                <div className="phrase">
                  <span>{en}</span>
                  <span className="tr">{tr}</span>
                  <div className="row" style={{ gap: 6 }}>
                    <button className="small" onClick={() => speak(en, rate)}>
                      ▶
                    </button>
                    <button
                      className={`small ${cur === en ? 'on' : ''}`}
                      onClick={() => setCur(cur === en ? null : en)}
                    >
                      Practise
                    </button>
                  </div>
                </div>
                {cur === en && (
                  <div style={{ marginTop: 8 }}>
                    <LineCheck text={en} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
