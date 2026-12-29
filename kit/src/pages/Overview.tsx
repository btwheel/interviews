import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Head, ModuleLinks } from '../components/Bits'
import { Icon } from '../components/Icon'
import { useChoice } from '../choice'
import { useProgress } from '../progress'
import { cap, modules, sims, track } from '../track'
import { entries, used } from '../words'
import { SimCard } from './Sims'
import { t } from '../i18n'

const ring = (share: number) => ({ '--p': `${share * 100}%` }) as CSSProperties

export function Overview() {
  const [{ read, last }] = useProgress()
  const { level, sector } = useChoice()
  const isRead = (id: string) => read.includes(`${id}@${level}`)
  const count = modules.filter((m) => isRead(m.id)).length
  const next = modules.find((m) => m.id === last && !isRead(m.id)) ?? modules.find((m) => !isRead(m.id)) ?? modules[0]
  const ranked = [...sims].sort((a, b) => +(b.level === level) - +(a.level === level))
  const featured = ranked.filter((s, i) => ranked.findIndex((x) => x.kind === s.kind) === i).slice(0, 3)
  const phases = track.phases.map((p) => {
    const list = modules.filter((m) => m.phase === p.n)
    return { ...p, list, done: list.filter((m) => isRead(m.id)).length }
  })
  return (
    <>
      <Head
        eyebrow={t('{n} of {all} modules done at {level} level', { n: count, all: modules.length, level: cap(level) })}
        title={track.title}
      >
        {track.tagline}
      </Head>

      <ol className="rail">
        {phases.map((p) => (
          <li key={p.n} className={`${p.done === p.list.length ? 'complete' : ''} ${p.n === next.phase ? 'now' : ''}`}>
            <button onClick={() => document.getElementById(`phase-${p.n}`)?.scrollIntoView()}>
              <span className="rail-dot" style={ring(p.done / p.list.length)}>
                <i>{p.done === p.list.length ? <Icon name="check" size={15} /> : p.n}</i>
              </span>
              <b>{p.title}</b>
              <small>
                {p.done}/{p.list.length}
              </small>
            </button>
          </li>
        ))}
      </ol>

      <section className="nextup">
        <span className="tile big">
          <Icon name={next.visual?.flow.steps[0]?.icon ?? 'book'} size={24} />
        </span>
        <div>
          <p className="eyebrow">{count ? t('Up next') : t('Start here')}</p>
          <h2>{next.title}</h2>
          <p>{next.visual?.oneLine ?? next.summary}</p>
        </div>
        <Link className="btn primary" to={`/m/${next.id}`}>
          {count ? t('Continue') : t('Start')}
          <span>{t('{n} min', { n: next.minutes })}</span>
        </Link>
      </section>

      {phases.map((p) => (
        <section key={p.n} id={`phase-${p.n}`} className="tasks">
          <header>
            <h2>
              <i>{p.n}</i>
              {p.title}
            </h2>
            <small>{t('{k} of {n} done', { k: p.done, n: p.list.length })}</small>
            <p>{p.note}</p>
          </header>
          <ul>
            {p.list.map((m) => (
              <li key={m.id}>
                <Link to={`/m/${m.id}`}>
                  <span className={isRead(m.id) ? 'state on' : 'state'}>
                    <Icon name="check" size={14} />
                    {isRead(m.id) && <span className="sr">{t('done')}</span>}
                  </span>
                  <span className="tile">
                    <Icon name={m.visual?.flow.steps[0]?.icon ?? 'book'} size={18} />
                  </span>
                  <span className="task-text">
                    <strong>{m.title}</strong>
                    <span>{m.visual?.oneLine ?? m.summary}</span>
                  </span>
                  <small>{t('{n} min', { n: m.minutes })}</small>
                  <Icon name="next" size={16} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <Link className="index-card" to="/words">
        <span className="tile big">
          <Icon name="book" size={24} />
        </span>
        <span>
          <strong>{t('Word index')}</strong>
          <span>
            {t('{n} terms in {c} categories. Search by name, abbreviation or meaning.', {
              n: entries.length,
              c: used.length,
            })}
          </span>
        </span>
        <Icon name="next" size={18} />
      </Link>

      {sims.length > 0 && (
        <section>
          <h2>{t('Practise on real work')}</h2>
          <div className="sim-grid">
            {featured.map((s) => (
              <SimCard key={s.id} s={s} />
            ))}
          </div>
          <p style={{ marginTop: 18 }}>
            <Link to="/sim">{t('All {n} simulations', { n: sims.length })}</Link>
          </p>
        </section>
      )}

      {sector && (
        <section className="twist">
          <h2>{sector.title}</h2>
          <p className="lead">{sector.summary}</p>
          <p>
            <Link className="btn" to="/sector">
              {t('See what changes in this sector')}
            </Link>
          </p>
        </section>
      )}

      <section>
        <h2>{t('The interview loop')}</h2>
        <p className="lead">{t('Names differ between companies. The questions behind the rounds do not.')}</p>
        <div className="rounds">
          {track.rounds.map((r) => (
            <details key={r.name}>
              <summary>
                {r.name}
                <span>{r.tests}</span>
              </summary>
              <dl>
                <dt>{t('How to prepare')}</dt>
                <dd>{r.prepare}</dd>
                <dt>{t('Where AI fits')}</dt>
                <dd>{r.ai}</dd>
                <dt>{t('Study')}</dt>
                <dd>
                  <ModuleLinks ids={r.modules} />
                </dd>
              </dl>
            </details>
          ))}
        </div>
        <p className="muted small" style={{ marginTop: 22 }}>
          {t('Progress stays in this browser.')}
        </p>
      </section>
    </>
  )
}
