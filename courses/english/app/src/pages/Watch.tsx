import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CHECKS, PRINCIPLES, ROADMAP, SHOW_CRITERIA, VIDEO } from '../content/method'
import { WATCH } from '../content/resources'
import { CHANNELS, KIND_LABEL, duration, thumb, videoById, views, type Channel } from '../content/watch'
import Resources from '../components/Resources'
import VideoStudio from '../components/VideoStudio'
import { useTutor } from '../components/Tutor'
import { uid, useStore, useStudyTimer, type Series, type Subs } from '../lib/store'
import type { Level } from '../content/syllabus'

const SUBS: [Subs, string][] = [
  ['tr+en', 'Turkish + English'],
  ['en', 'English only'],
  ['none', 'No subtitles'],
]
const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1']
const ORDER = ['A1', 'A2', 'B1', 'B2', 'C1']
const youtubeChannels = new Set(CHANNELS.map((c) => c.name.toLowerCase()))

export default function Watch() {
  useStudyTimer('watch')
  const { vid } = useParams()
  const { state } = useStore()
  const [tab, setTab] = useState<'library' | 'series' | 'method' | 'resources'>('library')
  if (vid) return <Player id={vid} />
  const more = WATCH.filter(
    (r) => !(r.url?.includes('youtube.com/@') && youtubeChannels.has(r.name.toLowerCase().replace(/ \(.*\)$/, ''))),
  )
  return (
    <div>
      <h1>Watching</h1>
      <p className="lead">
        Lots of English you understand. Pick videos at your level, watch them here with a tappable transcript, and
        follow one series from season 1 episode 1.
      </p>
      <div className="tabs">
        <button className={tab === 'library' ? 'on' : ''} onClick={() => setTab('library')}>
          Video library
        </button>
        <button className={tab === 'series' ? 'on' : ''} onClick={() => setTab('series')}>
          My series
        </button>
        <button className={tab === 'method' ? 'on' : ''} onClick={() => setTab('method')}>
          Method and roadmap
        </button>
        <button className={tab === 'resources' ? 'on' : ''} onClick={() => setTab('resources')}>
          Series and more
        </button>
      </div>
      {tab === 'library' && <Library />}
      {tab === 'series' && <SeriesTracker />}
      {tab === 'method' && <Method />}
      {tab === 'resources' && (
        <>
          <p className="sub">
            TV series, cartoons and sites to watch outside the app, sorted for level {state.level}. Faded cards are for
            other levels.
          </p>
          <Resources items={more} level={state.level} />
        </>
      )}
    </div>
  )
}

const fits = (c: Channel, level: Level) => c.levels.includes(level)

function Library() {
  const { state } = useStore()
  const [level, setLevel] = useState<Level | 'all'>(state.level)
  const [kind, setKind] = useState<Channel['kind'] | 'all'>('all')
  const [q, setQ] = useState('')
  const [hideSeen, setHideSeen] = useState(false)
  const seen = (id: string) => Boolean(state.done[`watch:${id}`])
  const channels = useMemo(() => {
    const query = q.trim().toLowerCase()
    return CHANNELS.filter((c) => (level === 'all' || fits(c, level)) && (kind === 'all' || c.kind === kind))
      .map((c) => ({
        ...c,
        videos: c.videos.filter(
          (v) =>
            (!query || v.title.toLowerCase().includes(query) || c.name.toLowerCase().includes(query)) &&
            !(hideSeen && seen(v.id)),
        ),
      }))
      .filter((c) => c.videos.length)
      .sort((a, b) => ORDER.indexOf(a.levels[0]) - ORDER.indexOf(b.levels[0]))
  }, [level, kind, q, hideSeen, state.done])
  const total = CHANNELS.reduce((n, c) => n + c.videos.length, 0)
  const watched = CHANNELS.reduce((n, c) => n + c.videos.filter((v) => seen(v.id)).length, 0)
  const next = CHANNELS.filter((c) => fits(c, state.level))
    .flatMap((c) => c.videos.map((v) => ({ v, c })))
    .find(({ v }) => !seen(v.id))
  return (
    <div>
      <div className="lib-bar">
        <div className="seg">
          <button className={level === 'all' ? 'on' : ''} onClick={() => setLevel('all')}>
            All
          </button>
          {LEVELS.map((l) => (
            <button key={l} className={level === l ? 'on' : ''} onClick={() => setLevel(l)}>
              {l}
            </button>
          ))}
        </div>
        <div className="seg">
          <button className={kind === 'all' ? 'on' : ''} onClick={() => setKind('all')}>
            Everything
          </button>
          {(Object.keys(KIND_LABEL) as Channel['kind'][]).map((k) => (
            <button key={k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>
              {KIND_LABEL[k]}
            </button>
          ))}
        </div>
        <input className="lib-q" placeholder="Filter videos" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="muted small">
          <input type="checkbox" checked={hideSeen} onChange={(e) => setHideSeen(e.target.checked)} /> Hide watched
        </label>
      </div>
      <p className="muted small">
        {total} videos from {CHANNELS.length} channels, the most watched of each. {watched} watched so far. Every video
        plays here with a tappable transcript: tap a word for its Turkish meaning, select a sentence and ask Claude.
      </p>
      {next && (
        <Link to={`/watch/${next.v.id}`} className="card next-up">
          <img src={thumb(next.v.id)} alt="" loading="lazy" />
          <div>
            <span className="tag">Up next for {state.level}</span>
            <h3>{next.v.title}</h3>
            <p className="muted small">
              {next.c.name} · {duration(next.v.duration)} · {next.c.why}
            </p>
          </div>
        </Link>
      )}
      {channels.length === 0 && <p className="muted">No videos match. Try another level or filter.</p>}
      {channels.map((c) => (
        <section key={c.handle} className="chan">
          <header className="chan-head">
            <div>
              <h2>{c.name}</h2>
              <p className="muted small">{c.why}</p>
            </div>
            <div className="chan-tags">
              {c.levels.map((l) => (
                <span key={l} className={l === state.level ? 'tag on' : 'tag'}>
                  {l}
                </span>
              ))}
              <span className="tag">{c.accent === 'mixed' ? 'mixed accents' : c.accent}</span>
              <span className="tag">{KIND_LABEL[c.kind]}</span>
            </div>
          </header>
          <div className="vrow">
            {c.videos.map((v) => (
              <Link key={v.id} to={`/watch/${v.id}`} className={seen(v.id) ? 'vcard seen' : 'vcard'}>
                <span className="vthumb">
                  <img src={thumb(v.id)} alt="" loading="lazy" />
                  <span className="vdur">{duration(v.duration)}</span>
                  {seen(v.id) && <span className="vseen">✓ Watched</span>}
                </span>
                <span className="vtitle">{v.title}</span>
                <span className="muted small">{views(v.views)} views</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function Player({ id }: { id: string }) {
  const { state, update } = useStore()
  const navigate = useNavigate()
  const tutor = useTutor()
  const hit = videoById[id]
  const key = `watch:${id}`
  const seen = Boolean(state.done[key])
  const list = hit?.channel.videos ?? []
  const at = list.findIndex((v) => v.id === id)
  const upNext = [...list.slice(at + 1), ...list.slice(0, Math.max(at, 0))]
  const markSeen = () =>
    update((s) => ({
      ...s,
      done: seen
        ? Object.fromEntries(Object.entries(s.done).filter(([k]) => k !== key))
        : { ...s.done, [key]: Date.now() },
    }))
  return (
    <div className="watch-player">
      <Link to="/watch" className="back">
        ← Video library
      </Link>
      <h1>{hit?.video.title ?? 'Video'}</h1>
      {hit && (
        <p className="muted">
          {hit.channel.name} · {hit.channel.levels.join(', ')} · {duration(hit.video.duration)} ·{' '}
          {views(hit.video.views)} views
        </p>
      )}
      <div className="row" style={{ gap: 8, margin: '10px 0 16px', flexWrap: 'wrap' }}>
        <button className={seen ? 'on' : 'primary'} onClick={markSeen}>
          {seen ? '✓ Watched' : 'Mark as watched'}
        </button>
        <Link className="btn" to={`/shadowing/${id}`}>
          Shadow this video
        </Link>
        <button
          onClick={() =>
            tutor.ask(
              hit?.video.title,
              'I am about to watch this video. Give me 8 useful words or phrases I will probably hear, with Turkish meanings, and 3 questions to answer while I watch.',
            )
          }
        >
          Prepare with Claude
        </button>
        <a className="btn" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer">
          Open on YouTube
        </a>
      </div>
      <VideoStudio key={id} id={id} />
      <details className="card" style={{ marginTop: 16 }}>
        <summary>
          <b>How to watch this</b>
        </summary>
        <ol className="sub">
          <li>First watch for the story. Do not stop.</li>
          <li>Watch again with the transcript. Tap words you do not know and save the useful ones.</li>
          <li>Pick three sentences you like. Loop each one and say it with the speaker.</li>
          <li>Tell Claude, in English, what the video was about in five sentences and ask for corrections.</li>
        </ol>
      </details>
      {upNext.length > 0 && (
        <>
          <h2>More from {hit!.channel.name}</h2>
          <div className="vrow wrap">
            {upNext.map((v) => (
              <button
                key={v.id}
                className={state.done[`watch:${v.id}`] ? 'vcard seen' : 'vcard'}
                onClick={() => navigate(`/watch/${v.id}`)}
              >
                <span className="vthumb">
                  <img src={thumb(v.id)} alt="" loading="lazy" />
                  <span className="vdur">{duration(v.duration)}</span>
                </span>
                <span className="vtitle">{v.title}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function Method() {
  const { state } = useStore()
  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="card">
        <div className="row" style={{ gap: 14, alignItems: 'start' }}>
          <a href={VIDEO.url} target="_blank" rel="noreferrer" style={{ flexShrink: 0 }}>
            <img
              src={`https://i.ytimg.com/vi/${VIDEO.id}/mqdefault.jpg`}
              alt=""
              width={200}
              style={{ borderRadius: 8, display: 'block' }}
            />
          </a>
          <div style={{ flex: 1, minWidth: 220 }}>
            <small>Based on</small>
            <h3>
              <a href={VIDEO.url} target="_blank" rel="noreferrer">
                {VIDEO.title}
              </a>
            </h3>
            <p className="muted">
              {VIDEO.channel}. Series only teach you English when you understand the English itself. The rules below are
              a summary in English.
            </p>
          </div>
        </div>
      </div>
      <div className="grid">
        {PRINCIPLES.map((p, i) => (
          <div key={i} className="card">
            <h3>
              {i + 1}. {p.title}
            </h3>
            <p className="muted" style={{ margin: 0 }}>
              {p.body}
            </p>
          </div>
        ))}
      </div>
      <h2>Roadmap A1 → C1</h2>
      <div className="list">
        {ROADMAP.map((r) => (
          <div key={r.level} style={{ background: r.level === state.level ? 'var(--teal-soft)' : undefined }}>
            <div className="row" style={{ alignItems: 'start' }}>
              <span className="tag lvl" style={{ fontSize: '.9rem' }}>
                {r.level}
              </span>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0 }}>
                  <b>Watch:</b> {r.watch}
                </p>
                <p style={{ margin: '4px 0' }}>
                  <b>Subtitles:</b> {r.subtitles}
                </p>
                <small>Examples: {r.examples.join(' · ')}</small>
              </div>
            </div>
          </div>
        ))}
      </div>
      <h2>How to choose a show</h2>
      <div className="grid">
        {SHOW_CRITERIA.map((c) => (
          <div key={c.title} className="card">
            <h3>{c.title}</h3>
            <p className="muted" style={{ margin: 0 }}>
              {c.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

function SeriesTracker() {
  const { state, update } = useStore()
  const [title, setTitle] = useState('')
  const [checking, setChecking] = useState<string | null>(null)
  const add = () => {
    if (!title.trim()) return
    const s: Series = {
      id: uid(),
      title: title.trim(),
      season: 1,
      episode: 1,
      subs: state.level <= 'A2' ? 'tr+en' : 'en',
      log: [],
    }
    update((st) => ({ ...st, series: [s, ...st.series] }))
    setTitle('')
  }
  const set = (id: string, patch: Partial<Series>) =>
    update((s) => ({ ...s, series: s.series.map((x) => (x.id === id ? { ...x, ...patch } : x)) }))
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="row">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Series name, e.g. Extr@ English"
          style={{ flex: 1, minWidth: 220 }}
        />
        <button className="primary" onClick={add}>
          Add series
        </button>
      </div>
      {state.series.length === 0 && (
        <div className="note teal">
          Pick one show from <b>What to watch</b> for level {state.level} and add it here. You will log each episode,
          answer four quick questions, and the tracker tells you when to change subtitles.
        </div>
      )}
      {state.series.map((s) => {
        const recent = s.log.slice(0, 3)
        const ready = recent.length === 3 && recent.every((l) => l.subs === s.subs && l.english >= 80)
        const tooHard = recent.length >= 2 && recent.slice(0, 2).every((l) => l.understood < 50)
        return (
          <div key={s.id} className="card stack">
            <div className="row between">
              <h3 style={{ margin: 0 }}>{s.title}</h3>
              <button
                className="ghost small"
                onClick={() =>
                  confirm(`Remove ${s.title} and its log?`) &&
                  update((st) => ({ ...st, series: st.series.filter((x) => x.id !== s.id) }))
                }
              >
                Remove
              </button>
            </div>
            <div className="row">
              <span className="muted">Next:</span>
              <label>
                S{' '}
                <input
                  type="number"
                  min={1}
                  value={s.season}
                  onChange={(e) => set(s.id, { season: Number(e.target.value) || 1 })}
                  style={{ width: 64 }}
                />
              </label>
              <label>
                E{' '}
                <input
                  type="number"
                  min={1}
                  value={s.episode}
                  onChange={(e) => set(s.id, { episode: Number(e.target.value) || 1 })}
                  style={{ width: 64 }}
                />
              </label>
              <div className="seg">
                {SUBS.map(([v, label]) => (
                  <button key={v} className={s.subs === v ? 'on' : ''} onClick={() => set(s.id, { subs: v })}>
                    {label}
                  </button>
                ))}
              </div>
              <span className="spacer" />
              <button className="primary" onClick={() => setChecking(s.id)}>
                I watched S{s.season}E{s.episode}
              </button>
            </div>
            {ready && s.subs !== 'none' && (
              <div className="note teal">
                You understood 80%+ of the English in your last three episodes. Try{' '}
                <b>{s.subs === 'tr+en' ? 'English only' : 'no subtitles'}</b> next.
              </div>
            )}
            {tooHard && (
              <div className="note">
                Two episodes under 50%: this show may be above your level. Try one from the list for a level lower, then
                come back.
              </div>
            )}
            {checking === s.id && <EpisodeCheck series={s} done={() => setChecking(null)} />}
            {s.log.length > 0 && (
              <table>
                <thead>
                  <tr>
                    <th>Episode</th>
                    <th>Subtitles</th>
                    <th>Understood</th>
                    <th>From the English</th>
                    <th>Phrases</th>
                  </tr>
                </thead>
                <tbody>
                  {s.log.slice(0, 12).map((l, i) => (
                    <tr key={i}>
                      <td>
                        S{l.season}E{l.episode}
                        <br />
                        <small>{new Date(l.date).toLocaleDateString('en-GB')}</small>
                      </td>
                      <td>{SUBS.find((x) => x[0] === l.subs)?.[1]}</td>
                      <td>{l.understood}%</td>
                      <td>{l.english}%</td>
                      <td style={{ whiteSpace: 'pre-wrap' }}>{l.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )
      })}
    </div>
  )
}

function EpisodeCheck({ series, done }: { series: Series; done: () => void }) {
  const { update } = useStore()
  const [understood, setUnderstood] = useState(70)
  const [english, setEnglish] = useState(50)
  const [note, setNote] = useState('')
  const save = () => {
    update((s) => ({
      ...s,
      series: s.series.map((x) =>
        x.id === series.id
          ? {
              ...x,
              episode: x.episode + 1,
              log: [
                {
                  date: Date.now(),
                  season: x.season,
                  episode: x.episode,
                  subs: x.subs,
                  understood,
                  english,
                  note: note.trim(),
                },
                ...x.log,
              ],
            }
          : x,
      ),
    }))
    done()
  }
  return (
    <div className="card" style={{ background: 'var(--paper)' }}>
      <h3>
        After S{series.season}E{series.episode}
      </h3>
      <ul className="muted">
        {CHECKS.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <label className="stack" style={{ gap: 4 }}>
        <span>
          How much of the story did I follow? <b>{understood}%</b>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={understood}
          onChange={(e) => setUnderstood(Number(e.target.value))}
        />
      </label>
      <label className="stack" style={{ gap: 4, marginTop: 10 }}>
        <span>
          How much of that came from the English, not the picture or the Turkish line? <b>{english}%</b>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={english}
          onChange={(e) => setEnglish(Number(e.target.value))}
        />
      </label>
      <label className="stack" style={{ gap: 4, marginTop: 10 }}>
        <span>Three phrases I remember</span>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={'I’m on my way\nWhat are you up to?\nNo way!'}
        />
      </label>
      <div className="row" style={{ marginTop: 10 }}>
        <button className="primary" onClick={save}>
          Save and go to E{series.episode + 1}
        </button>
        <button className="ghost" onClick={done}>
          Cancel
        </button>
      </div>
    </div>
  )
}
