import { useEffect, useMemo, useState } from 'react'
import { loadWords, type Word } from '../lib/dict'
import { speak } from '../lib/speech'
import { dayNumber, useStore, useStudyTimer, type State } from '../lib/store'
import YouGlish from '../components/YouGlish'
import { Tappable } from '../components/WordPopup'

interface List {
  id: string
  title: string
  note: string
  words: Word[]
}

const BANDS = 10
const INTERVALS = [0, 1, 3, 7, 14, 30, 60]

function useLists() {
  const [all, setAll] = useState<Word[] | null>(null)
  useEffect(() => {
    loadWords().then(setAll)
  }, [])
  return useMemo<List[] | null>(() => {
    if (!all) return null
    const byRank = [...all].sort((a, b) => a.rank - b.rank)
    const bands = Array.from({ length: BANDS }, (_, i) => ({
      id: `band${i + 1}`,
      title: `${(i * 1000 + 1).toLocaleString()}–${((i + 1) * 1000).toLocaleString()}`,
      note:
        i === 0
          ? 'The most frequent 1,000 words cover about 80% of everyday text.'
          : i < 3
            ? 'With 3,000 words you follow most TV episodes.'
            : i < 5
              ? 'Up to 5,000: comfortable reading and films.'
              : 'Up to 10,000: near-native range for reading.',
      words: byRank.slice(i * 1000, (i + 1) * 1000),
    }))
    const tagged = (t: string) => byRank.filter((w) => w.tags.includes(t))
    return [
      ...bands,
      {
        id: 'bsl',
        title: 'Business (BSL)',
        note: 'Business Service List: words of business English beyond the general list.',
        words: tagged('b'),
      },
      {
        id: 'tsl',
        title: 'TOEIC (TSL)',
        note: 'TOEIC Service List: workplace words that come up in the TOEIC test.',
        words: tagged('t'),
      },
      {
        id: 'nawl',
        title: 'Academic (NAWL)',
        note: 'New Academic Word List: words of academic and technical texts.',
        words: tagged('a'),
      },
    ]
  }, [all])
}

export default function Vocabulary() {
  useStudyTimer('vocab')
  const lists = useLists()
  const { state } = useStore()
  const [tab, setTab] = useState<'learn' | 'review' | 'browse' | 'saved'>('learn')
  const [listId, setListId] = useState(() => localStorage.getItem('vocab-list') ?? 'band1')
  const due = Object.entries(state.words).filter(([, w]) => w.s === 'learning' && w.due <= dayNumber())
  useEffect(() => {
    localStorage.setItem('vocab-list', listId)
  }, [listId])
  const list = lists?.find((l) => l.id === listId)
  return (
    <div>
      <h1>Vocabulary</h1>
      <p className="lead">
        The most frequent words first, each with its Turkish meaning, an example and real YouTube clips through
        YouGlish. Every list remembers where you stopped.
      </p>
      <div className="tabs">
        <button className={tab === 'learn' ? 'on' : ''} onClick={() => setTab('learn')}>
          Learn new
        </button>
        <button className={tab === 'review' ? 'on' : ''} onClick={() => setTab('review')}>
          Review {due.length > 0 && <span className="tag warn">{due.length}</span>}
        </button>
        <button className={tab === 'browse' ? 'on' : ''} onClick={() => setTab('browse')}>
          Browse lists
        </button>
        <button className={tab === 'saved' ? 'on' : ''} onClick={() => setTab('saved')}>
          My words <span className="tag">{state.saved.length}</span>
        </button>
      </div>
      {!lists ? (
        <p className="muted">Loading word lists…</p>
      ) : (
        <>
          {(tab === 'learn' || tab === 'browse') && <ListPicker lists={lists} value={listId} onChange={setListId} />}
          {tab === 'learn' && list && <Learn list={list} />}
          {tab === 'review' && <Review lists={lists} />}
          {tab === 'browse' && list && <Browse list={list} />}
          {tab === 'saved' && <Saved />}
        </>
      )}
      <p style={{ marginTop: 40 }}>
        <small>
          Word lists: NGSL, NAWL, BSL and TSL by Browne, Culligan and Phillips (newgeneralservicelist.com, CC BY-SA
          4.0), ranked by frequency. Turkish meanings: written for this studio for the first 3,000 words and the
          business and TOEIC lists, FreeDict English-Turkish (GPL) for the rest.
        </small>
      </p>
    </div>
  )
}

function ListPicker({ lists, value, onChange }: { lists: List[]; value: string; onChange: (id: string) => void }) {
  const { state } = useStore()
  return (
    <div className="stack" style={{ gap: 8, marginBottom: 18 }}>
      <div className="row" style={{ gap: 6 }}>
        {lists.map((l) => {
          const pos = state.listPos[l.id] ?? 0
          return (
            <button
              key={l.id}
              className={`small ${l.id === value ? 'on' : ''}`}
              onClick={() => onChange(l.id)}
              title={`${pos} of ${l.words.length}`}
            >
              {l.title}
              {pos > 0 && <span className="muted"> {Math.round((pos / l.words.length) * 100)}%</span>}
            </button>
          )
        })}
      </div>
      <small>{lists.find((l) => l.id === value)?.note}</small>
    </div>
  )
}

const bump = (s: State, w: string, good: boolean): State => {
  const cur = s.words[w] ?? { s: 'learning' as const, box: 0, due: dayNumber() }
  const box = good ? cur.box + 1 : 1
  return {
    ...s,
    words: {
      ...s.words,
      [w]:
        box >= INTERVALS.length
          ? { s: 'known', box, due: dayNumber() + 365 }
          : { s: 'learning', box, due: dayNumber() + INTERVALS[box] },
    },
  }
}

function Learn({ list }: { list: List }) {
  const { state, update } = useStore()
  const pos = Math.min(state.listPos[list.id] ?? 0, list.words.length - 1)
  const [skipKnown, setSkipKnown] = useState(true)
  const w = list.words[pos]
  const [show, setShow] = useState(false)
  const [clips, setClips] = useState(true)
  useEffect(() => {
    setShow(false)
  }, [pos, list.id])
  if (!w) return <p>List finished.</p>
  const go = (n: number) => {
    let next = Math.max(0, Math.min(list.words.length - 1, n))
    if (skipKnown && n > pos)
      while (next < list.words.length - 1 && state.words[list.words[next].w]?.s === 'known') next++
    update((s) => ({ ...s, listPos: { ...s.listPos, [list.id]: next } }))
  }
  const mark = (known: boolean) => {
    update((s) => ({
      ...(known
        ? { ...s, words: { ...s.words, [w.w]: { s: 'known', box: INTERVALS.length, due: dayNumber() + 365 } } }
        : bump(s, w.w, false)),
    }))
    go(pos + 1)
  }
  const st = state.words[w.w]
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="row between">
        <span className="muted">
          Word {pos + 1} of {list.words.length.toLocaleString()} in {list.title}
        </span>
        <div className="row">
          <label className="row" style={{ gap: 6 }}>
            <input type="checkbox" checked={skipKnown} onChange={(e) => setSkipKnown(e.target.checked)} /> Skip words I
            know
          </label>
          <label className="row" style={{ gap: 6 }}>
            Go to{' '}
            <input
              type="number"
              min={1}
              max={list.words.length}
              defaultValue={pos + 1}
              key={pos}
              style={{ width: 80 }}
              onKeyDown={(e) => e.key === 'Enter' && go(Number((e.target as HTMLInputElement).value) - 1)}
            />
          </label>
        </div>
      </div>
      <div className="bar">
        <i style={{ width: `${(pos / list.words.length) * 100}%` }} />
      </div>
      <div className="card flash">
        <div className="row" style={{ justifyContent: 'center', gap: 6 }}>
          <span className="tag">#{w.rank.toLocaleString()}</span>
          {st && <span className={`tag ${st.s === 'known' ? 'good' : 'warn'}`}>{st.s}</span>}
        </div>
        <div className="hw" style={{ margin: '10px 0' }}>
          {w.w}
        </div>
        <button className="small" onClick={() => speak(w.w, 0.85)}>
          ▶ Say it
        </button>
        {show ? (
          <div style={{ marginTop: 16 }}>
            <p style={{ fontSize: '1.3rem', color: 'var(--orange)', fontWeight: 600 }}>{w.tr || '—'}</p>
            {w.en && <p className="muted">{w.en}</p>}
            {w.ex && (
              <p style={{ fontFamily: 'var(--serif)', fontSize: '1.1rem' }}>
                <Tappable text={w.ex} source="vocabulary" current={w.w} />{' '}
                <button className="ghost small" onClick={() => speak(w.ex, 0.9)}>
                  ▶
                </button>
              </p>
            )}
          </div>
        ) : (
          <div style={{ marginTop: 16 }}>
            <button onClick={() => setShow(true)}>Show meaning</button>
          </div>
        )}
        <div className="row" style={{ justifyContent: 'center', marginTop: 18 }}>
          <button onClick={() => go(pos - 1)} disabled={pos === 0}>
            ← Back
          </button>
          <button className="accent" onClick={() => mark(false)}>
            Learn this word
          </button>
          <button className="primary" onClick={() => mark(true)}>
            I know it
          </button>
          <button className="ghost" onClick={() => go(pos + 1)}>
            Skip →
          </button>
        </div>
      </div>
      <div className="row between">
        <h3 style={{ margin: 0 }}>“{w.w}” in real videos</h3>
        <button className="small ghost" onClick={() => setClips(!clips)}>
          {clips ? 'Hide clips' : 'Show clips'}
        </button>
      </div>
      {clips && <YouGlish query={w.w} />}
    </div>
  )
}

function Review({ lists }: { lists: List[] }) {
  const { state, update } = useStore()
  const index = useMemo(() => new Map(lists.flatMap((l) => l.words).map((w) => [w.w, w])), [lists])
  const due = Object.entries(state.words)
    .filter(([, w]) => w.s === 'learning' && w.due <= dayNumber())
    .map(([k]) => k)
  const [show, setShow] = useState(false)
  const [clips, setClips] = useState(false)
  const word = due[0]
  useEffect(() => {
    setShow(false)
  }, [word])
  const learning = Object.values(state.words).filter((w) => w.s === 'learning').length
  const known = Object.values(state.words).filter((w) => w.s === 'known').length
  if (!word)
    return (
      <div className="note teal">
        Nothing to review today. {learning} words in progress, {known} known. New words come from <b>Learn new</b> and
        from words you save while reading or watching.
      </div>
    )
  const w = index.get(word)
  const saved = state.saved.find((s) => s.word === word)
  const answer = (good: boolean) => update((s) => bump(s, word, good))
  return (
    <div className="stack" style={{ gap: 16 }}>
      <span className="muted">
        {due.length} due today · {learning} in progress · {known} known
      </span>
      <div className="card flash">
        <div className="hw">{word}</div>
        <button className="small" onClick={() => speak(word, 0.85)}>
          ▶ Say it
        </button>
        {saved?.sentence && !show && (
          <p className="muted" style={{ marginTop: 12 }}>
            “{saved.sentence.replace(new RegExp(`\\b${word}\\b`, 'i'), '____')}”
          </p>
        )}
        {show ? (
          <div style={{ marginTop: 16 }}>
            <p style={{ fontSize: '1.3rem', color: 'var(--orange)', fontWeight: 600 }}>{w?.tr || '—'}</p>
            {w?.en && <p className="muted">{w.en}</p>}
            {(saved?.sentence || w?.ex) && <p style={{ fontFamily: 'var(--serif)' }}>{saved?.sentence || w?.ex}</p>}
            <div className="row" style={{ justifyContent: 'center' }}>
              <button className="accent" onClick={() => answer(false)}>
                Again
              </button>
              <button className="primary" onClick={() => answer(true)}>
                I knew it
              </button>
            </div>
            <small>
              Box {state.words[word].box}. “I knew it” moves it to{' '}
              {INTERVALS[Math.min(state.words[word].box + 1, INTERVALS.length - 1)]} days.
            </small>
          </div>
        ) : (
          <div style={{ marginTop: 16 }}>
            <button className="primary" onClick={() => setShow(true)}>
              Show answer
            </button>
          </div>
        )}
      </div>
      <button className="small ghost" onClick={() => setClips(!clips)} style={{ alignSelf: 'start' }}>
        {clips ? 'Hide' : 'Show'} YouGlish clips
      </button>
      {clips && <YouGlish query={word} />}
    </div>
  )
}

function Browse({ list }: { list: List }) {
  const { state, update } = useStore()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<'all' | 'new' | 'learning' | 'known'>('all')
  const [limit, setLimit] = useState(200)
  const rows = list.words.filter((w) => {
    const st = state.words[w.w]?.s ?? 'new'
    return (
      (filter === 'all' || st === filter) &&
      (!q || w.w.includes(q.toLowerCase()) || w.tr.toLowerCase().includes(q.toLowerCase()))
    )
  })
  const toggle = (w: string) =>
    update((s) => {
      const cur = s.words[w]
      const words = { ...s.words }
      if (!cur) words[w] = { s: 'learning', box: 1, due: dayNumber() }
      else if (cur.s === 'learning') words[w] = { s: 'known', box: INTERVALS.length, due: dayNumber() + 365 }
      else delete words[w]
      return { ...s, words }
    })
  return (
    <div className="stack">
      <div className="row">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search English or Turkish"
          style={{ flex: 1, minWidth: 200 }}
        />
        <div className="seg">
          {(['all', 'new', 'learning', 'known'] as const).map((f) => (
            <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Word</th>
            <th>Turkish</th>
            <th>Example</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, limit).map((w) => {
            const st = state.words[w.w]?.s ?? 'new'
            return (
              <tr key={w.w}>
                <td className="muted">{w.rank}</td>
                <td>
                  <b>{w.w}</b>{' '}
                  <button className="ghost small" onClick={() => speak(w.w, 0.85)} aria-label={`Say ${w.w}`}>
                    ▶
                  </button>
                </td>
                <td>{w.tr}</td>
                <td className="muted" style={{ maxWidth: 360 }}>
                  {w.ex}
                </td>
                <td>
                  <button className={`small ${st === 'known' ? 'on' : ''}`} onClick={() => toggle(w.w)}>
                    {st}
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {rows.length > limit && (
        <button onClick={() => setLimit(limit + 300)}>Show more ({rows.length - limit} left)</button>
      )}
    </div>
  )
}

function Saved() {
  const { state, update } = useStore()
  const [all, setAll] = useState<Map<string, Word>>(new Map())
  useEffect(() => {
    loadWords().then((l) => setAll(new Map(l.map((w) => [w.w, w]))))
  }, [])
  if (!state.saved.length)
    return (
      <p className="muted">
        Tap any word in a transcript, a book or an example and press “Save word”. It lands here and in your review
        queue.
      </p>
    )
  return (
    <div className="list">
      {state.saved.map((s) => (
        <div key={s.word} className="row" style={{ alignItems: 'start' }}>
          <div style={{ flex: 1 }}>
            <b>{s.word}</b> <span style={{ color: 'var(--orange)' }}>{all.get(s.word)?.tr}</span>
            {s.sentence && (
              <div className="muted" style={{ fontFamily: 'var(--serif)' }}>
                “{s.sentence}”
              </div>
            )}
            <small>
              {s.source} · {new Date(s.date).toLocaleDateString('en-GB')}
            </small>
          </div>
          <button className="ghost small" onClick={() => speak(s.sentence || s.word, 0.9)}>
            ▶
          </button>
          <button
            className="ghost small"
            onClick={() => update((st) => ({ ...st, saved: st.saved.filter((x) => x.word !== s.word) }))}
          >
            Remove
          </button>
        </div>
      ))}
    </div>
  )
}
