import { useEffect } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import { Inline, List, Markdown, Out, Prompt } from '../components/Bits'
import { Doc } from '../components/Doc'
import { Icon } from '../components/Icon'
import { Drill } from '../components/Question'
import { BigPicture, Cheat, Watch } from '../components/Visuals'
import { useChoice } from '../choice'
import { toggle, useProgress } from '../progress'
import { byId, ground, modules, simsFor, track } from '../track'
import type { Module } from '../types'
import { SimCard } from './Sims'
import { WordList } from '../components/Word'
import { t } from '../i18n'

const tabs = [
  ['', t('Learn')],
  ['practice', t('Practice')],
  ['ai', t('With AI')],
  ['words', t('Words')],
  ['deeper', t('Go deeper')],
] as const

const depths = [
  ['cold', t('Know cold'), t('Say these without looking anything up.')],
  ['explain', t('Explain'), t('Know the mechanism and the trade-off.')],
  ['lookup', t('Look up'), t('Nobody expects you to memorise these.')],
] as const

function Depth({ m }: { m: Module }) {
  return (
    <section>
      <h2>{t('How deep to go')}</h2>
      <div className="depth">
        {depths.map(([id, title, note]) => (
          <div key={id} className={id}>
            <h3>{title}</h3>
            <p>{note}</p>
            <List items={m.depth[id]} />
          </div>
        ))}
      </div>
    </section>
  )
}

function ForYou({ m }: { m: Module }) {
  const { level, sector } = useChoice()
  const layer = m.levels?.[level],
    twist = sector?.modules.find((x) => x.id === m.id)?.twist
  if (!layer && !twist) return null
  return (
    <section key={level + sector?.id} className="for-you swap">
      {layer && (
        <>
          <h2>{t('At {level} level', { level })}</h2>
          <p className="lead">
            <Inline>{layer.bar}</Inline>
          </p>
          <List items={layer.know} kind="cold" />
          <div className="trap">
            <Icon name="alert" />
            <p>
              <strong>{t('What makes you look one level lower:')}</strong> <Inline>{layer.trap}</Inline>
            </p>
          </div>
        </>
      )}
      {twist && sector && (
        <div className="twist">
          <h3>{t('{sector}: what changes', { sector: sector.title })}</h3>
          <p>
            <Inline>{twist}</Inline>
          </p>
          <Link to="/sector">{t('More about this sector')}</Link>
        </div>
      )}
    </section>
  )
}

// Every lesson has the same six sections in the same order, in every language.
const parts = ['idea', 'how', 'choices', 'breaks', 'ai-errors', 'interview']

function Learn({ m }: { m: Module }) {
  const v = m.visual
  const lesson = m.lesson
    .split(/^## /m)
    .filter((x) => x.trim())
    .map((x) => ({ title: x.slice(0, x.indexOf('\n')), body: x.slice(x.indexOf('\n')) }))
  const sims = simsFor(m.id)
  return (
    <>
      {v && (
        <section className="primer">
          <div>
            <h3>{t('You should already know')}</h3>
            <List items={v.know} />
          </div>
          <div>
            <h3>{t('After this module you can')}</h3>
            <List items={v.learn} kind="cold" />
          </div>
        </section>
      )}
      {v && <BigPicture v={v} />}
      {lesson.map((p, i) => (
        <section key={p.title} className={`lesson ${parts[i] ?? ''}`}>
          <h2>{p.title}</h2>
          <Markdown>{p.body}</Markdown>
        </section>
      ))}
      <ForYou m={m} />
      <Depth m={m} />
      {v && <Cheat v={v} />}
      {v && <Watch v={v} />}
      {sims.length > 0 && (
        <section>
          <h2>{t('Now do the work')}</h2>
          <div className="sim-grid">
            {sims.map((s) => (
              <SimCard key={s.id} s={s} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}

function ModuleWords({ m }: { m: Module }) {
  return (
    <>
      <p className="lead">{t('The right word gets a better answer from an interviewer, and from a model.')}</p>
      <WordList keywords={m.keywords} />
    </>
  )
}

function ModuleAi({ m }: { m: Module }) {
  return (
    <>
      <div className="task">
        <h3>{t('The task')}</h3>
        <p>{m.ai.scenario}</p>
        <Link className="btn primary" to={`/lab/${m.id}`}>
          {t('Write the prompt yourself first')}
        </Link>
      </div>
      <h2>{t('Give it this context')}</h2>
      <List items={m.ai.context} />
      <h2>{t('What most people write')}</h2>
      <blockquote className="weak">{m.ai.weak}</blockquote>
      <h2>{t('A prompt that works')}</h2>
      <Prompt text={m.ai.strong} />
      <h2>{t('Why it works')}</h2>
      <List items={m.ai.why} />
      <h2>{t('After the model answers')}</h2>
      <div className="pair">
        <div className="yes">
          <h3>{t('Check the output')}</h3>
          <List items={m.ai.verify} kind="cold" />
        </div>
        <div>
          <h3>{t('Keep these decisions')}</h3>
          <List items={m.ai.human} />
        </div>
      </div>
      <h2>{t('Where to find the facts')}</h2>
      <dl className="find">
        {m.find.map((f) => (
          <div key={f.need}>
            <dt>{f.need}</dt>
            <dd>
              <Inline>{f.how}</Inline> <Out href={f.url}>{f.source}</Out>
            </dd>
          </div>
        ))}
      </dl>
    </>
  )
}

function Practice({ m }: { m: Module }) {
  const sims = simsFor(m.id)
  const { level } = useChoice()
  const layer = m.levels?.[level]
  return (
    <>
      <h2>{t('Interview questions')}</h2>
      <Drill key={level} id={m.id} questions={m.questions} />
      {layer && (
        <section key={`${level}-task`} className="swap">
          <h2>{t('A {level} task', { level })}</h2>
          <div className="task">
            <p>
              <Inline>{layer.task}</Inline>
            </p>
            <details className="part">
              <summary>{t('A strong response')}</summary>
              <p>
                <Inline>{layer.strong}</Inline>
              </p>
            </details>
          </div>
        </section>
      )}
      {sims.length > 0 && (
        <section>
          <h2>{t('Simulations')}</h2>
          <div className="sim-grid">
            {sims.map((s) => (
              <SimCard key={s.id} s={s} />
            ))}
          </div>
        </section>
      )}
      <p style={{ marginTop: 28 }}>
        <Link className="btn" to={`/lab/${m.id}`}>
          {t('Write the prompt for this job')}
        </Link>
      </p>
    </>
  )
}

const kindIcon = { docs: 'doc', article: 'doc', video: 'play', course: 'layers', book: 'book', repo: 'code' }

function Deeper({ m }: { m: Module }) {
  return (
    <>
      <h2>{t('Worth real depth')}</h2>
      <dl className="find">
        {m.deepen.map((d) => (
          <div key={d.topic}>
            <dt>{d.topic}</dt>
            <dd>
              <Inline>{d.why}</Inline> <Out href={d.url}>{d.source}</Out>
            </dd>
          </div>
        ))}
      </dl>
      <h2>{t('Sources we trust')}</h2>
      <ul className="shelf">
        {m.resources.map((r) => (
          <li key={r.url}>
            <span>
              <Icon name={kindIcon[r.kind]} />
            </span>
            <div>
              <Out href={r.url}>{r.title}</Out>
              <small>
                {r.source}, {t(r.kind)}
              </small>
              <p>{r.why}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

const views = { '': Learn, words: ModuleWords, ai: ModuleAi, practice: Practice, deeper: Deeper }

export function ModulePage() {
  const { id, tab = '' } = useParams()
  const m = byId(id)
  const { level, sector } = useChoice()
  const [{ read }, update] = useProgress()
  useEffect(() => {
    if (m) update(() => ({ last: m.id }))
  }, [m?.id])
  if (!m)
    return (
      <p className="lead">
        {t('This module does not exist.')} <Link to="/">{t('Back to the overview')}</Link>
      </p>
    )
  const View = views[tab as keyof typeof views] ?? Learn
  const at = modules.indexOf(m),
    next = modules[at + 1],
    previous = modules[at - 1]
  const doneKey = `${m.id}@${level}`,
    done = read.includes(doneKey)
  const count: Partial<Record<string, number>> = {
    practice: m.questions.length + simsFor(m.id).length,
    words: m.keywords.length,
  }
  const head = (
    <>
      <header className="cover">
        <div>
          <nav className="crumbs" aria-label={t('Breadcrumb')}>
            <Link to="/">{t('My path')}</Link>
            <span aria-hidden>/</span>
            <span>{track.phases.find((p) => p.n === m.phase)?.title}</span>
          </nav>
          <h1>{m.title}</h1>
          <p>{m.visual?.oneLine ?? m.summary}</p>
          <ul className="facts">
            <li>
              <Icon name="clock" size={17} />
              {t('{n} minutes', { n: m.minutes })}
            </li>
            <li>
              <Icon name="mic" size={17} />
              {t('{n} questions', { n: m.questions.length })}
            </li>
            <li>
              <Icon name="book" size={17} />
              {t('{n} words', { n: m.keywords.length })}
            </li>
          </ul>
        </div>
      </header>
      <nav className="tabs" aria-label={t('Module sections')}>
        {tabs.map(([t, label]) => (
          <NavLink key={t} end to={`/m/${m.id}${t && `/${t}`}`}>
            {label}
            {count[t] && <small>{count[t]}</small>}
          </NavLink>
        ))}
      </nav>
    </>
  )
  return (
    <Doc view={`${m.id}/${tab}/${level}/${sector?.id}`} style={ground(m.phase)} head={head}>
      {m.englishOnly && <p className="muted">{t('This module is still in English.')}</p>}
      <View m={m} />
      <footer className="module-foot">
        <button
          className={done ? 'btn' : 'btn primary'}
          aria-pressed={done}
          onClick={() => update((p) => ({ read: toggle(p.read, doneKey) }))}
        >
          {done ? t('Done at {level} level. Undo', { level }) : t('Mark as done at {level} level', { level })}
        </button>
        {previous && (
          <Link className="btn" to={`/m/${previous.id}`}>
            {t('Previous: {title}', { title: previous.title })}
          </Link>
        )}
        {next && (
          <Link className="btn" to={`/m/${next.id}`}>
            {t('Next: {title}', { title: next.title })}
          </Link>
        )}
      </footer>
    </Doc>
  )
}
