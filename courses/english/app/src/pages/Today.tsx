import { Link } from 'react-router-dom'
import { LEVELS, type Level } from '../content/syllabus'
import { ROADMAP, VIDEO } from '../content/method'
import { topicById } from '../content/grammar'
import { VIDEOS } from '../content/shadowing'
import { LIBRARY } from '../content/reading'
import { SKILLS, dayNumber, streak, today, useStore, weakTopics, type Skill } from '../lib/store'

// Minutes per skill as a share of the daily goal. Input (watching, listening, reading) dominates early,
// output (writing, speaking) grows with level.
const MIX: Record<Level, Partial<Record<Skill, number>>> = {
  A1: { watch: 0.3, listen: 0.15, vocab: 0.25, grammar: 0.2, shadow: 0.1 },
  A2: { watch: 0.3, shadow: 0.15, vocab: 0.2, grammar: 0.2, read: 0.15 },
  B1: { watch: 0.3, shadow: 0.15, vocab: 0.15, grammar: 0.15, read: 0.1, write: 0.1, speak: 0.05 },
  B2: { watch: 0.3, shadow: 0.1, vocab: 0.1, grammar: 0.1, read: 0.15, write: 0.1, speak: 0.15 },
  C1: { watch: 0.25, listen: 0.1, shadow: 0.1, vocab: 0.1, read: 0.15, write: 0.15, speak: 0.15 },
}
const PATH: Record<Skill, string> = {
  watch: '/watch',
  listen: '/listen',
  shadow: '/shadowing',
  vocab: '/vocabulary',
  grammar: '/grammar',
  read: '/reading',
  write: '/writing',
  speak: '/speaking',
}

export default function Today() {
  const { state, update } = useStore()
  const d = today()
  const done = state.log[d] ?? {}
  const total = Object.values(done).reduce((a, b) => a + (b ?? 0), 0)
  const mix = MIX[state.level]
  const road = ROADMAP.find((r) => r.level === state.level)!
  const due = Object.values(state.words).filter((w) => w.s === 'learning' && w.due <= dayNumber()).length
  const weak = weakTopics(state).slice(0, 4)
  const series = [...state.series].sort((a, b) => (b.log[0]?.date ?? 0) - (a.log[0]?.date ?? 0))[0]
  const lastRead = Object.entries(state.reading).sort((a, b) => b[1].updated - a[1].updated)[0]
  const lastShadow = Object.entries(state.shadow).sort((a, b) => b[1].last - a[1].last)[0]
  const shadowVideo = lastShadow
    ? VIDEOS.find((v) => v.yt === lastShadow[0])
    : VIDEOS.find((v) => v.level === state.level)
  const days = Array.from({ length: 28 }, (_, i) => {
    const x = new Date()
    x.setDate(x.getDate() - 27 + i)
    const m = Object.values(state.log[x.toLocaleDateString('sv-SE')] ?? {}).reduce((a, b) => a + (b ?? 0), 0)
    return { m, label: x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) }
  })

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div>
        <h1>Today</h1>
        <p className="lead">
          Lots of English you understand, every day, from one series you follow, plus a little speaking, writing and
          grammar. The method follows{' '}
          <a href={VIDEO.url} target="_blank" rel="noreferrer">
            {VIDEO.channel}
          </a>
          : level-matched input first.
        </p>
      </div>

      <div className="grid">
        <div className="card">
          <div className="stat">
            {total} <small style={{ display: 'inline', fontSize: '1rem' }}>/ {state.goal} min</small>
          </div>
          <small>studied today</small>
          <div className="bar" style={{ marginTop: 10 }}>
            <i style={{ width: `${Math.min(100, (total / state.goal) * 100)}%` }} />
          </div>
        </div>
        <div className="card">
          <div className="stat">{streak(state.log)}</div>
          <small>day streak</small>
          <div className="day" style={{ marginTop: 10 }}>
            {days.slice(14).map((x, i) => (
              <i
                key={i}
                title={`${x.label}: ${x.m} min`}
                className={x.m >= state.goal ? 'l3' : x.m >= state.goal / 2 ? 'l2' : x.m > 0 ? 'l1' : ''}
              />
            ))}
          </div>
        </div>
        <div className="card">
          <div className="row between">
            <label className="muted" htmlFor="lvl">
              My level
            </label>
            <select
              id="lvl"
              value={state.level}
              onChange={(e) => update((s) => ({ ...s, level: e.target.value as Level }))}
            >
              {LEVELS.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
          <div className="row between" style={{ marginTop: 8 }}>
            <label className="muted" htmlFor="goal">
              Daily goal
            </label>
            <select
              id="goal"
              value={state.goal}
              onChange={(e) => update((s) => ({ ...s, goal: Number(e.target.value) }))}
            >
              {[20, 30, 45, 60, 90, 120].map((g) => (
                <option key={g} value={g}>
                  {g} min
                </option>
              ))}
            </select>
          </div>
          <small style={{ display: 'block', marginTop: 8 }}>
            Not sure? Watch one episode of the roadmap’s show: if you pause every 15 seconds, pick the level below.
          </small>
        </div>
      </div>

      <section>
        <h2>Today’s plan for {state.level}</h2>
        <p className="sub">
          {road.watch} Subtitles: {road.subtitles}
        </p>
        <div className="list">
          {SKILLS.filter((s) => mix[s.id]).map((s) => {
            const goal = Math.round((mix[s.id] ?? 0) * state.goal)
            const m = done[s.id] ?? 0
            return (
              <Link key={s.id} to={PATH[s.id]} className="item">
                <span style={{ width: 120, fontWeight: 600 }}>{s.label}</span>
                <span className="bar" style={{ flex: 1 }}>
                  <i style={{ width: `${Math.min(100, (m / goal) * 100)}%` }} />
                </span>
                <span className="muted" style={{ width: 80, textAlign: 'right' }}>
                  {m}/{goal} min
                </span>
                {m >= goal && <span className="tag good">done</span>}
              </Link>
            )
          })}
        </div>
        <small>Minutes count while a section is open and the tab is visible.</small>
      </section>

      <section>
        <h2>Continue</h2>
        <div className="grid">
          <Link to="/watch" className="card" style={{ color: 'inherit', textDecoration: 'none' }}>
            <small>Your series</small>
            <h3>{series ? `${series.title} · S${series.season}E${series.episode}` : 'Pick one series'}</h3>
            <p className="muted" style={{ margin: 0 }}>
              {series
                ? 'Next episode, then the post-episode check.'
                : `Start from S1E1. Ideas for ${state.level}: ${road.examples.slice(0, 3).join(', ')}.`}
            </p>
          </Link>
          <Link to="/vocabulary" className="card" style={{ color: 'inherit', textDecoration: 'none' }}>
            <small>Vocabulary</small>
            <h3>{due > 0 ? `${due} words to review` : 'Learn new words'}</h3>
            <p className="muted" style={{ margin: 0 }}>
              Most frequent words first, with YouGlish clips. You continue where you stopped.
            </p>
          </Link>
          {shadowVideo && (
            <Link
              to={`/shadowing/${shadowVideo.yt}`}
              className="card"
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              <small>Shadowing {lastShadow ? `· ${lastShadow[1].reps} rounds so far` : ''}</small>
              <h3>{shadowVideo.title}</h3>
              <p className="muted" style={{ margin: 0 }}>
                {shadowVideo.speaker} · {shadowVideo.level}. Ten minutes, same clip for a few days.
              </p>
            </Link>
          )}
          <Link
            to={lastRead ? `/reading/${lastRead[0]}` : '/reading'}
            className="card"
            style={{ color: 'inherit', textDecoration: 'none' }}
          >
            <small>Reading</small>
            <h3>{lastRead ? lastRead[1].title : (LIBRARY.find((b) => b.level === state.level)?.title ?? 'Library')}</h3>
            <p className="muted" style={{ margin: 0 }}>
              Tap any word for its Turkish meaning.
            </p>
          </Link>
        </div>
      </section>

      <section>
        <h2>Grammar to go back to</h2>
        {weak.length ? (
          <div className="list">
            {weak.map(([id, n]) => (
              <Link key={id} to={`/grammar/${id}`} className="item">
                <span className="tag lvl">{topicById[id]?.level ?? '?'}</span>
                <span style={{ flex: 1 }}>{topicById[id]?.title ?? id}</span>
                <span className="tag warn">
                  {n} {n === 1 ? 'mistake' : 'mistakes'}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="muted">
            No weak topics yet. Your mistakes in writing, speaking and grammar exercises will collect here and link to
            the right lesson.
          </p>
        )}
      </section>
    </div>
  )
}
